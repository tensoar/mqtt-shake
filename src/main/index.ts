import path from 'path'
import 'reflect-metadata'
import fs from 'fs'
import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { join } from 'path'
import { electronApp, is, optimizer } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import DataSourceManager from './db/DataSourceManager'
import ServiceRegistry from './db/ServiceRegistry'
import SubscriptionService from './db/service/SubscriptionService'
import GpbSchemaService from './db/service/GpbSchemaService'
import BrokerConfigService from './db/service/BrokerConfigService'
import AppSettingService from './db/service/AppSettingService'
import { ServiceName } from '@shared/service/Constants'
import { ActionResult, AppActionPayload } from '@shared/types'
import GpbManager from './gpb/GpbManager'
import MqttClientManager from './mqtt/MqttClientManager'
import BrokerServerManager from './broker/BrokerServerManager'

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('mqtt-shake.labrador.ink')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  await DataSourceManager.initialize()

  ServiceRegistry.register(ServiceName.SUBSCRIPTION_SERVICE, SubscriptionService.instance())
  ServiceRegistry.register(ServiceName.GPB_SCHEMA_SERVICE, GpbSchemaService.instance())
  ServiceRegistry.register(ServiceName.BROKER_CONFIG_SERVICE, BrokerConfigService.instance())
  ServiceRegistry.register(ServiceName.APP_SETTING_SERVICE, AppSettingService.instance())

  ipcMain.handle('call-service', async (_event, { serviceName, method, args }) => {
    const service = ServiceRegistry.getService(serviceName)
    if (!service || typeof service[method] !== 'function') {
      throw new Error(`Method ${method} not found on service ${serviceName}`)
    }
    const result = await service[method].apply(service, args)
    if (serviceName === ServiceName.GPB_SCHEMA_SERVICE && (method === 'save' || method === 'removeById')) {
      const id = method === 'removeById' ? args?.[0] : result?.id
      if (typeof id === 'number') GpbManager.instance().invalidateCache(id)
    }
    return result
  })

  ipcMain.handle('app-action', async (_event, payload: AppActionPayload): Promise<ActionResult> => {
    try {
      switch (payload.action) {
        case 'mqtt-conn-connect':
          await MqttClientManager.instance().connectConnection(payload)
          return { success: true }
        case 'mqtt-conn-disconnect':
          await MqttClientManager.instance().disconnectConnection(payload.connKey)
          return { success: true }
        case 'mqtt-sub-add':
          await MqttClientManager.instance().addSubscription(payload.connKey, payload.subscriptionId)
          return { success: true }
        case 'mqtt-sub-remove':
          await MqttClientManager.instance().removeSubscription(payload.connKey, payload.subscriptionId)
          return { success: true }
        case 'mqtt-connect':
          await MqttClientManager.instance().connect(payload.subscriptionId)
          return { success: true }
        case 'mqtt-disconnect':
          await MqttClientManager.instance().disconnect(payload.subscriptionId)
          return { success: true }
        case 'mqtt-publish': {
          const msg = await MqttClientManager.instance().publish(payload)
          return { success: true, data: msg }
        }
        case 'broker-start': {
          const status = await BrokerServerManager.instance().start(payload.brokerId)
          return { success: true, data: status }
        }
        case 'broker-stop': {
          const status = await BrokerServerManager.instance().stop(payload.brokerId)
          return { success: true, data: status }
        }
        case 'broker-restart': {
          const status = await BrokerServerManager.instance().restart(payload.brokerId)
          return { success: true, data: status }
        }
        case 'broker-list-status':
          return { success: true, data: BrokerServerManager.instance().listStatuses() }
        case 'gpb-inspect': {
          const inspection = await GpbManager.instance().inspect({
            schemaId: payload.schemaId,
            filePath: payload.filePath,
            content: payload.content
          })
          return { success: true, data: inspection }
        }
        case 'gpb-encode': {
          const res = await GpbManager.instance().encodeFromJson(
            payload.schemaId,
            payload.messageType,
            payload.jsonText
          )
          return {
            success: true,
            data: { hex: res.hex, base64: res.base64, sizeBytes: res.sizeBytes }
          }
        }
        case 'gpb-decode': {
          const jsonText = await GpbManager.instance().decodeTextInput(
            payload.schemaId,
            payload.messageType,
            payload.input,
            payload.inputEncoding,
            payload.options
          )
          return { success: true, data: jsonText }
        }
        case 'gpb-pick-file': {
          const win = BrowserWindow.getFocusedWindow()
          const opts = {
            title: 'Select .proto schema file',
            properties: ['openFile'],
            filters: [{ name: 'Protobuf Schema', extensions: ['proto'] }]
          }
          const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts)
          if (res.canceled || res.filePaths.length === 0) {
            return { success: true, data: null }
          }
          const filePath = res.filePaths[0]
          const content = fs.readFileSync(path.resolve(filePath), 'utf-8').replace(/^\uFEFF/, '')
          return { success: true, data: { filePath, content } }
        }
        case 'gpb-read-file': {
          const content = fs.readFileSync(payload.filePath, 'utf-8')
          return { success: true, data: content }
        }
        case 'get-default-save-dir': {
          const dir = path.join(app.getPath('documents'), 'kafka-shake-message')
          return { success: true, data: dir }
        }
        case 'pick-save-dir': {
          const win = BrowserWindow.getFocusedWindow()
          const opts = {
            title: 'Select message save folder',
            properties: ['openDirectory', 'createDirectory'] as Array<'openDirectory' | 'createDirectory'>
          }
          const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts)
          if (res.canceled || res.filePaths.length === 0) {
            return { success: true, data: null }
          }
          return { success: true, data: res.filePaths[0] }
        }
        case 'file-save-start': {
          const dir =
            payload.saveDir && payload.saveDir.trim()
              ? payload.saveDir.trim()
              : path.join(app.getPath('documents'), 'kafka-shake-message')
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true })
          }
          const safeTopic = (payload.topic || 'mqtt')
            .replace(/[^\w.-]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 64) || 'mqtt'
          const d = new Date()
          const pad = (n: number) => String(n).padStart(2, '0')
          const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`
          const rand = Math.random().toString(36).slice(2, 8)
          const filePath = path.join(dir, `${safeTopic}_${stamp}_${rand}.text`)
          fs.writeFileSync(filePath, '', 'utf-8')
          return { success: true, data: { filePath } }
        }
        case 'file-save-append': {
          const dir = path.dirname(payload.filePath)
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true })
          }
          const d = new Date(payload.timestamp)
          const pad = (n: number, l = 2) => String(n).padStart(l, '0')
          const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`
          fs.appendFileSync(payload.filePath, `${dateStr} ${payload.topic}\n${payload.content}\n\n`, 'utf-8')
          return { success: true, data: true }
        }
        default:
          return { success: false, error: 'Unknown action' }
      }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  await BrokerServerManager.instance().autoStartConfigured()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  MqttClientManager.instance().disconnectAll().catch(() => {})
  BrokerServerManager.instance().stopAll().catch(() => {})
})
