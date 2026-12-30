export type PayloadFormat = 'plain_text' | 'json' | 'gpb' | 'hex'
export type MqttProtocol = 'mqtt' | 'mqtts' | 'ws' | 'wss'
export type MqttQoS = 0 | 1 | 2
export type GpbBytesMode = 'base64' | 'hex' | 'array'
export type GpbLongMode = 'string' | 'number'
export type GpbEnumMode = 'string' | 'number'

export interface GpbDecodeOptions {
  longs: GpbLongMode
  enums: GpbEnumMode
  defaults: boolean
  bytes: GpbBytesMode
  convertTs: boolean
}

export interface GpbFieldInfo {
  name: string
  type: string
  id: number
  repeated: boolean
  required: boolean
  optional: boolean
  map: boolean
  keyType?: string
}

export interface GpbMessageTypeInfo {
  fullName: string
  name: string
  fields: GpbFieldInfo[]
}

export interface GpbSchemaInspection {
  valid: boolean
  error?: string
  packageName: string
  messageTypes: GpbMessageTypeInfo[]
  enums: Array<{ fullName: string; values: Record<string, number> }>
}

export interface IMqttMessage {
  id: string
  subscriptionId: number
  topic: string
  qos: MqttQoS
  retain: boolean
  timestamp: number
  sizeBytes: number
  format: PayloadFormat
  rawText: string
  rawHex: string
  rawBase64: string
  parsedJson?: string
  decodeError?: string
  direction: 'in' | 'out'
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface ConnectionStatusEvent {
  subscriptionId: number
  state: ConnectionState
  error?: string
}

export interface BrokerClientInfo {
  id: string
  remoteAddress: string
  connectedAt: number
  username?: string
}

export interface BrokerLogEntry {
  id: string
  timestamp: number
  level: 'info' | 'warn' | 'error'
  event: 'start' | 'stop' | 'error' | 'connect' | 'disconnect' | 'publish' | 'subscribe' | 'auth_fail'
  message: string
}

export interface BrokerRuntimeStatus {
  brokerId: number
  running: boolean
  port: number
  host: string
  startedAt?: number
  connectedClients: number
  messagesReceived: number
  messagesPublished: number
  error?: string
  clients: BrokerClientInfo[]
  logs: BrokerLogEntry[]
}

export interface ActionResult<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface MqttConnectPayload {
  action: 'mqtt-connect'
  subscriptionId: number
}

export interface MqttDisconnectPayload {
  action: 'mqtt-disconnect'
  subscriptionId: number
}

export interface MqttPublishPayload {
  action: 'mqtt-publish'
  subscriptionId: number
  topic: string
  payload: string
  format: PayloadFormat
  qos: MqttQoS
  retain: boolean
  gpbSchemaId?: number | null
  gpbMessageType?: string
}

export interface BrokerStartPayload {
  action: 'broker-start'
  brokerId: number
}

export interface BrokerStopPayload {
  action: 'broker-stop'
  brokerId: number
}

export interface BrokerRestartPayload {
  action: 'broker-restart'
  brokerId: number
}

export interface BrokerListStatusPayload {
  action: 'broker-list-status'
}

export interface GpbInspectPayload {
  action: 'gpb-inspect'
  schemaId?: number
  filePath?: string
  content?: string
}

export interface GpbEncodePayload {
  action: 'gpb-encode'
  schemaId: number
  messageType: string
  jsonText: string
}

export interface GpbDecodePayload {
  action: 'gpb-decode'
  schemaId: number
  messageType: string
  input: string
  inputEncoding: 'hex' | 'base64'
  options?: Partial<GpbDecodeOptions>
}

export interface GpbPickFilePayload {
  action: 'gpb-pick-file'
}

export interface GpbReadFilePayload {
  action: 'gpb-read-file'
  filePath: string
}


export interface GetDefaultSaveDirPayload {
  action: 'get-default-save-dir'
}

export interface PickSaveDirPayload {
  action: 'pick-save-dir'
}

export interface FileSaveStartPayload {
  action: 'file-save-start'
  topic: string
  saveDir?: string
}

export interface FileSaveAppendPayload {
  action: 'file-save-append'
  filePath: string
  timestamp: number
  topic: string
  content: string
}


export interface MqttConnectConnPayload {
  action: 'mqtt-conn-connect'
  connKey: string
  protocol: MqttProtocol
  host: string
  port: number
  clientId: string
  username: string
  password: string
  cleanSession: boolean
  keepalive: number
  rejectUnauthorized: boolean
}

export interface MqttDisconnectConnPayload {
  action: 'mqtt-conn-disconnect'
  connKey: string
}

export interface MqttSubAddPayload {
  action: 'mqtt-sub-add'
  connKey: string
  subscriptionId: number
}

export interface MqttSubRemovePayload {
  action: 'mqtt-sub-remove'
  connKey: string
  subscriptionId: number
}

export type AppActionPayload =
  | MqttConnectPayload
  | MqttDisconnectPayload
  | MqttPublishPayload
  | BrokerStartPayload
  | BrokerStopPayload
  | BrokerRestartPayload
  | BrokerListStatusPayload
  | GpbInspectPayload
  | GpbEncodePayload
  | GpbDecodePayload
  | GpbPickFilePayload
  | GpbReadFilePayload
  | GetDefaultSaveDirPayload
  | PickSaveDirPayload
  | FileSaveStartPayload
  | FileSaveAppendPayload
  | MqttConnectConnPayload
  | MqttDisconnectConnPayload
  | MqttSubAddPayload
  | MqttSubRemovePayload
