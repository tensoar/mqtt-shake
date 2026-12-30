import { ElectronAPI } from '@electron-toolkit/preload'
import {
  ActionResult,
  AppActionPayload,
  BrokerRuntimeStatus,
  ConnectionStatusEvent,
  IMqttMessage
} from '@shared/types'

export interface CustomAPI {
  callService: (serviceName: string, method: string, ...args: unknown[]) => Promise<unknown>
  callAction: <T = unknown>(payload: AppActionPayload) => Promise<ActionResult<T>>
  onMqttMessage: (callback: (msg: IMqttMessage) => void) => () => void
  onConnectionStatus: (callback: (evt: ConnectionStatusEvent) => void) => () => void
  onBrokerStatus: (callback: (status: BrokerRuntimeStatus) => void) => () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: CustomAPI
  }
}
