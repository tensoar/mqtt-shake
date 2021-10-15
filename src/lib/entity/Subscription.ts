import { PayloadType } from "../Constants";

export default class Subscription {
    id: string;
    alias: string;
    topic: string;
    qos: number;
    payloadType: PayloadType;
    gpbFileId: string;
    connectionId: string;
}
