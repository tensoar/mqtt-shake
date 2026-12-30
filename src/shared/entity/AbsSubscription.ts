import Identifiable from './Identifiable'
import { MqttProtocol, MqttQoS, PayloadFormat } from '../types'

export default interface AbsSubscription extends Identifiable {
  note: string
  protocol: MqttProtocol
  host: string
  port: number
  topic: string
  qos: MqttQoS
  clientId: string
  username: string
  password: string
  cleanSession: boolean
  keepalive: number
  rejectUnauthorized: boolean
  payloadType: PayloadFormat
  gpbSchemaId?: number | null
  gpbMessageType: string
  createdAt?: number
}
