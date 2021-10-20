import { Client } from 'mqtt';
import Connection from '../entity/Connection';
import Subscription from '../entity/Subscription';
import MqttMessageEventEmitter from '../event/MqttMessageEventEmitter';

class MqttClientManagerUtil {
    private static readonly client: Map<string, Client> = new Map();

    static onListen() {
        MqttMessageEventEmitter.addNewConnectionListener(this.addNewConnection);
        MqttMessageEventEmitter.addNewSubscriptionListener(this.addNewSubscription);
        MqttMessageEventEmitter.addRemoveConnectionListener(this.removeConnection);
        MqttMessageEventEmitter.addRemoveSubscriptionListener(this.removeSubscription);
    }

    static async addNewConnection(connection: Connection) {

    }

    static async removeConnection(connectionId: string) {

    }

    static async addNewSubscription(subscription: Subscription) {

    }

    static async removeSubscription(subscrptionId: string) {

    }
}

MqttClientManagerUtil.onListen();

export default MqttClientManagerUtil;
