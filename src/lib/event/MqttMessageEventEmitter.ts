import EventEmitter from "events";
import Connection from "../entity/Connection";
import Subscription from "../entity/Subscription";

const MqttEventType = {
    NEW_CONNECTION: 'NEW_CONNECTION',
    NEW_SUBSCRIPTION: 'NEW_SUBSCRIPTION',
    REMOVE_CONNECTION: 'REMOVE_CONNECTION',
    REMOVE_SUBSCRIPTION: 'REMOVE_SUBSCRIPTION'
}

export default class MqttMessageEventEmitter {
    private static readonly eventEmitter = new EventEmitter();

    static addMessageListener(subscriptionId: string, cb: (topic: string, content: string | Record<string, any>) => void) {
        this.eventEmitter.addListener(subscriptionId, cb);;
    }

    static removeMessageListener(subscriptionId: string, listener: (topic: string, content: string | Record<string, any>) => void) {
        this.eventEmitter.removeListener(subscriptionId, listener);
    }

    static emitMessage(subscriptionId: string, topic: string, content: any) {
        this.eventEmitter.emit(subscriptionId, topic, content);;
    }
}