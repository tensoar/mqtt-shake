import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import {
  ActionResult,
  AppActionPayload,
  BrokerRuntimeStatus,
  ConnectionStatusEvent,
  IMqttMessage
} from '@shared/types'

const api = {
  callService: (serviceName: string, method: string, ...args: unknown[]) => {
    return ipcRenderer.invoke('call-service', { serviceName, method, args })
  },
  callAction: <T = unknown>(payload: AppActionPayload): Promise<ActionResult<T>> => {
    return ipcRenderer.invoke('app-action', payload)
  },
  onMqttMessage: (callback: (msg: IMqttMessage) => void) => {
    const listener = (_event: IpcRendererEvent, data: IMqttMessage) => callback(data)
    ipcRenderer.on('mqtt-message', listener)
    return () => ipcRenderer.removeListener('mqtt-message', listener)
  },
  onConnectionStatus: (callback: (evt: ConnectionStatusEvent) => void) => {
    const listener = (_event: IpcRendererEvent, data: ConnectionStatusEvent) => callback(data)
    ipcRenderer.on('mqtt-status', listener)
    return () => ipcRenderer.removeListener('mqtt-status', listener)
  },
  onBrokerStatus: (callback: (status: BrokerRuntimeStatus) => void) => {
    const listener = (_event: IpcRendererEvent, data: BrokerRuntimeStatus) => callback(data)
    ipcRenderer.on('broker-status', listener)
    return () => ipcRenderer.removeListener('broker-status', listener)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
