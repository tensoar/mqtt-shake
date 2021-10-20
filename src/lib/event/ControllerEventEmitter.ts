import { EventEmitter } from 'events';

const ControllerEventType = {
    OPEN_CONNECTION: 'OPEN_CONNECTION',
    OPEN_SUBSCRIPTION: 'OPEN_SUBSCRIPTION',
}

export default class ControllerEventEmitter {
    private static readonly eventEmitter = new EventEmitter();

    static addOpenConnectionListener(cb: (connectionId: string) => void) {
        this.eventEmitter.addListener(ControllerEventType.OPEN_CONNECTION, cb);
    }

    static emitOpenConnectionListener(connectionId: string) {
        this.eventEmitter.emit(ControllerEventType.OPEN_CONNECTION, connectionId);
    }

    static removeOpenConnectionListener(listener: (...args: any[]) => void) {
        this.eventEmitter.removeListener(ControllerEventType.OPEN_CONNECTION, listener);
    }

    static addOpenSubscriptionListener(cb: (subscriptionId: string) => void) {
        return this.eventEmitter.addListener(ControllerEventType.OPEN_SUBSCRIPTION, cb);
    }

    static emitOpenSubscription(subscriptionId: string) {
        this.eventEmitter.emit(ControllerEventType.OPEN_SUBSCRIPTION, subscriptionId);
    }

    static removeOpenSubscriptionListener(listener: (...args: any[]) => void) {
        this.eventEmitter.removeListener(ControllerEventType.OPEN_SUBSCRIPTION, listener);
    }
}
