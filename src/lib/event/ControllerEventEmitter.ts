import { EventEmitter } from 'events';

const ControllerEventType = {
    OPEN_CONNECTION: 'OPEN_CONNECTION',
    OPEN_SUBSCRIPTION: 'OPEN_SUBSCRIPTION',
    ADD_CONNECTION: 'ADD_CONNECTION',
    SHOW_GLOBAL_NOTIFICATION: 'SHOW_GLOBAL_NOTIFICATION',
    SHOW_GLOBAL_MESSAGE: 'SHOW_GLOBAL_MESSAGE'
}

export default class ControllerEventEmitter {
    private static readonly eventEmitter = new EventEmitter();
    private static readonly DEFAULT_MESSSAGE_DURATION_SEC = 3;
    private static readonly DEFAULT_NOTIFICATION_DURATION_SEC = 5;

    static addOpenConnectionListener(cb: (connectionId: string) => void) {
        this.eventEmitter.addListener(ControllerEventType.OPEN_CONNECTION, cb);
    }

    static emitOpenConnection(connectionId: string) {
        this.eventEmitter.emit(ControllerEventType.OPEN_CONNECTION, connectionId);
    }

    static removeOpenConnectionListener(listener: (...args: any[]) => void) {
        this.eventEmitter.removeListener(ControllerEventType.OPEN_CONNECTION, listener);
    }

    static addAddConnectionListener(cb: () => void) {
        this.eventEmitter.addListener(ControllerEventType.ADD_CONNECTION, cb);
    }

    static emitAddConnection() {
        this.eventEmitter.emit(ControllerEventType.ADD_CONNECTION);
    }

    static removeAddConnectionListener(listener: (...args: any[]) => void) {
        this.eventEmitter.removeListener(ControllerEventType.ADD_CONNECTION, listener);
    }

    /** subscription */

    static addOpenSubscriptionListener(cb: (subscriptionId: string) => void) {
        return this.eventEmitter.addListener(ControllerEventType.OPEN_SUBSCRIPTION, cb);
    }

    static emitOpenSubscription(subscriptionId: string) {
        this.eventEmitter.emit(ControllerEventType.OPEN_SUBSCRIPTION, subscriptionId);
    }

    static removeOpenSubscriptionListener(listener: (...args: any[]) => void) {
        this.eventEmitter.removeListener(ControllerEventType.OPEN_SUBSCRIPTION, listener);
    }

    static addShowMessageLister(cb: (message: string, type: 'success' | 'error' | 'warning', duration: number) => void) {
        return this.eventEmitter.addListener(ControllerEventType.SHOW_GLOBAL_MESSAGE, cb);
    }

    static removeShowMessageLister(listener: (message: string, type: 'success' | 'error' | 'warning', duration: number) => void) {
        return this.eventEmitter.removeListener(ControllerEventType.SHOW_GLOBAL_MESSAGE, listener);
    }

    static emitMessage(message: string, type: 'success' | 'error' | 'warning', duration?: number) {
        this.eventEmitter.emit(ControllerEventType.SHOW_GLOBAL_MESSAGE, message, type, duration || this.DEFAULT_MESSSAGE_DURATION_SEC);
    }

    static addShowNotificationLister(cb: (title: string, content: string, duration: number) => void) {
        return this.eventEmitter.addListener(ControllerEventType.SHOW_GLOBAL_NOTIFICATION, cb);
    }

    static removeShowNotificationLister(listener: (title: string, content: string, duration: number) => void) {
        return this.eventEmitter.removeListener(ControllerEventType.SHOW_GLOBAL_NOTIFICATION, listener);
    }

    static emitNotification(title: string, content: string, duration?: number) {
        this.eventEmitter.emit(ControllerEventType.SHOW_GLOBAL_NOTIFICATION, title, content, duration || this.DEFAULT_NOTIFICATION_DURATION_SEC);
    }
}
