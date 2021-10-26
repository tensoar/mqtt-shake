import { QoS } from "mqtt-packet";
import { PayloadType } from "../types";

export default class Subscription {
    id: string;
    key: string;
    alias: string;
    topic: string;
    qos: QoS;
    payloadType: PayloadType;
    gpbFileId: string;
    gpbFilePath: string;
    connectionId: string;
}
