import { Client, MqttClient, connect as mqttConnect, QoS, Packet } from 'mqtt';
import _ from "lodash";
import { loadSync as loadProtoSync, Root } from "protobufjs";

import { PayloadType } from '../types';
import Connection from '../entity/Connection';
import Subscription from '../entity/Subscription';
import ControllerEventEmitter from '../event/ControllerEventEmitter';
import MqttMessageEventEmitter from '../event/MqttMessageEventEmitter';

class MqttClientManagerUtil {
    private static readonly MQTT_SEPARATOR = '/';
    private static readonly MQTT_WILDCARD_ALL = '#';
    private static readonly MQTT_WILDCARD_SINGLE = '+';
    private static readonly clients: Map<string, {connection: Connection, client: Client}> = new Map();
    private static readonly subscriptions: Map<string, Subscription[]> = new Map();
    private static readonly gpbRoot: Map<string, Root> = new Map();

    static getRoot(subscription: Subscription) {
        let root = this.gpbRoot.get(subscription.gpbFilePath);
        if (!root) {
            root = loadProtoSync(subscription.gpbFilePath);
            this.gpbRoot.set(subscription.gpbFilePath, root);
        }
        return root
    }

    static getGpbMessageName(topic: string) {
        // TODO 命名规则进行
        return 'meas';
    }

    static decodeGpbPayload2Json(subscription: Subscription, topic: string, payload: any) {
        try {
            const root = this.getRoot(subscription);
            const mType = root.lookupType(this.getGpbMessageName(topic));
            return mType.decode(payload).toJSON();
        } catch (e) {
            ControllerEventEmitter.emitMessage(`Load or decode message for topic ${topic} failed ...`, 'error');
            throw(e);
        }
    }

    static removeHandlerKeySharedPrefix(handlerKey: string) {
        return handlerKey && handlerKey.startsWith('$share') ? handlerKey.split('/').slice(2).join('/') : handlerKey;
    }

    static matchMqttPattern(pattern: string, topic: string) {
        const patternSegments = pattern.split(this.MQTT_SEPARATOR);
        const topicSegments = topic.split(this.MQTT_SEPARATOR);
    
        const patternSegmentsLength = patternSegments.length;
        const topicSegmentsLength = topicSegments.length;
        const lastIndex = patternSegmentsLength - 1;
    
        for (let i = 0; i < patternSegmentsLength; i++) {
            const currentPattern = patternSegments[i];
            const patternChar = currentPattern[0];
            const currentTopic = topicSegments[i];
        
            if (!currentTopic && !currentPattern) {
                continue;
            }
            if (!currentTopic && currentPattern !== this.MQTT_WILDCARD_ALL) {
                return false;
            }
            if (patternChar === this.MQTT_WILDCARD_ALL) {
                return i === lastIndex;
            }
            if (
                patternChar !== this.MQTT_WILDCARD_SINGLE &&
                currentPattern !== currentTopic
            ) {
                return false;
            }
        }
        return patternSegmentsLength === topicSegmentsLength;
    }

    static async decodeMessage(subscription: Subscription, topic: string, messageContent: string | Buffer) {
        try {
            if (subscription.payloadType === "gpb") {
                return this.decodeGpbPayload2Json(subscription, topic, messageContent);
            } else {
                return typeof messageContent === "string" ? messageContent: messageContent.toString();
            }
        } catch (e) {
            return messageContent;
        }
    }

    static async openConnection(connection: Connection): Promise<{connection: Connection, client: Client}> {
        return new Promise((resolve, reject) => {
            try {
                const client = mqttConnect(`mqtt://${connection.host}:${connection.port}`, {
                    clientId: `mqtt-suber_${new Date().getTime()}_${Math.random().toString(32).substring(2, 5)}`
                });
                client.on('connect', () => ControllerEventEmitter.emitMessage(`${connection.alias}已连接`, 'success'));
                client.on('message', async (topic: string, message: string | Buffer) => {
                    
                    const subscriptionsOfConnection = this.subscriptions.get(connection.id);
                    const subs = _.filter(subscriptionsOfConnection, sub => this.matchMqttPattern(this.removeHandlerKeySharedPrefix(sub.topic), topic));
                    
                    if (!subs.length) {
                        ControllerEventEmitter.emitMessage(`Match pattern for topic ${topic} failed ...`, 'error');
                        return '';
                    }
                    for (let sub of subs) {
                        const messageDecoded = await this.decodeMessage(sub, topic, message);
                        MqttMessageEventEmitter.emitMessage(sub.id, topic, messageDecoded);
                    }
                });
                client.on('reconnect', () => ControllerEventEmitter.emitNotification(`重新连接`, `尝试重新连接${connection.alias}`));
                client.on('close', () => ControllerEventEmitter.emitNotification('链接关闭', `连接${connection.alias}已关闭`));
                client.on('disconnect', () => ControllerEventEmitter.emitNotification('连接断开', `连接${connection.alias}已断开`));
                client.on('offline', () => ControllerEventEmitter.emitNotification('离线', `连接${connection.alias}离线`));
                client.on('error', (err) => ControllerEventEmitter.emitNotification(`发生错误`, `连接${connection.alias}错误: ${JSON.stringify(err)}`));
                this.clients.set(connection.id, {connection, client});
                resolve({connection, client});
            } catch(e) {
                reject(e);
            }
        })
    }

    static closeConnection(connectionId: string) {
        const mc = this.clients.get(connectionId);
        if (mc) {
            mc.client.end();
            this.clients.delete(connectionId);
        }
    }

    static async subscript(connectionId: string, subscription: Subscription) {
        const mc = this.clients.get(connectionId);
        const subs = this.subscriptions.get(connectionId);
        if (subs) {
            subs.push(subscription);
            this.subscriptions.set(connectionId, subs);
        } else {
            this.subscriptions.set(connectionId, [subscription]);
        }
        return new Promise((resolve, reject) => {
            mc?.client.subscribe(subscription.topic, {qos: subscription.qos || 0}, (err, granted) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(granted);
                }
            });
        })
    }

    static async unsubscript(connectionId: string, subscription: Subscription): Promise<Packet> {
        const mc = this.clients.get(connectionId);
        const subs = this.subscriptions.get(connectionId);
        if (subs) {
            _.remove(subs, sub => sub.id === subscription.id);
            this.subscriptions.set(connectionId, subs);
        }
        return new Promise((resolve, reject) => {
            mc?.client.unsubscribe(subscription.topic, (error?: Error, packet?: Packet) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(packet!);
                }
            });
        });
    }

    static getByConnectionId(connectionId: string) {
        return this.clients.get(connectionId);
    }
 }

export default MqttClientManagerUtil;
