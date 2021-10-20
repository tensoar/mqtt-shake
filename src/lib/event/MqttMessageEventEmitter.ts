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

    /** ------- new connection -------- */
    static addNewConnectionListener(cb: (connection: Connection) => void) {
        this.eventEmitter.addListener(MqttEventType.NEW_CONNECTION, cb);
    }

    static emitNewConnection(connection: Connection) {
        this.eventEmitter.emit(MqttEventType.NEW_CONNECTION, connection);
    }

    static removeNewConnectionListener(cb: (connection: Connection) => void) {
        this.eventEmitter.removeListener(MqttEventType.NEW_CONNECTION, cb);
    }

    /** ------- new subscription -------- */

    static addNewSubscriptionListener(cb: (subscription: Subscription) => void) {
        this.eventEmitter.addListener(MqttEventType.NEW_SUBSCRIPTION, cb);
    }

    static emitNewSubscription(subscription: Subscription) {
        this.eventEmitter.emit(MqttEventType.NEW_SUBSCRIPTION, subscription);
    }

    static removeNewSubscriptionListener(cb: (subscription: Subscription) => void) {
        this.eventEmitter.removeListener(MqttEventType.NEW_SUBSCRIPTION, cb);
    }

    /** ------- remove connection -------- */
    static addRemoveConnectionListener(cb: (connectionId: string) => void) {
        this.eventEmitter.addListener(MqttEventType.REMOVE_CONNECTION, cb);
    }

    static emitRemoveConnection(connectionId: string) {
        this.eventEmitter.emit(MqttEventType.REMOVE_CONNECTION, connectionId);
    }

    static removeRemoveConnectionListener(cb: (connectionId: string) => void) {
        this.eventEmitter.removeListener(MqttEventType.REMOVE_CONNECTION, cb);
    }

    /** ------- remove subscription -------- */
    static addRemoveSubscriptionListener(cb: (subscriptionId: string) => void) {
        this.eventEmitter.addListener(MqttEventType.REMOVE_SUBSCRIPTION, cb);
    }

    static emitRemoveSubscription(subscriptionId: string) {
        this.eventEmitter.emit(MqttEventType.REMOVE_SUBSCRIPTION, subscriptionId);
    }

    static removeRemoveSubscriptionListener(cb: (subscriptionId: string) => void) {
        this.eventEmitter.removeListener(MqttEventType.REMOVE_SUBSCRIPTION, cb);
    }
}