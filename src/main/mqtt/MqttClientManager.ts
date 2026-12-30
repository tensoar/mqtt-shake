import { BrowserWindow } from 'electron'
import mqtt, { MqttClient, IClientOptions } from 'mqtt'
import SubscriptionService from '@main/db/service/SubscriptionService'
import GpbManager from '@main/gpb/GpbManager'
import AbsSubscription from '@shared/entity/AbsSubscription'
import {
  ConnectionStatusEvent,
  IMqttMessage,
  MqttConnectConnPayload,
  MqttPublishPayload,
  PayloadFormat
} from '@shared/types'

function bufferToHex(buf: Buffer): string {
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ')
}

/**
 * Standard MQTT topic filter matcher supporting single-level (+) and multi-level (#) wildcards.
 */
function matchMqttTopic(filter: string, topic: string): boolean {
  if (filter === topic || filter === '#') return true
  const filterLevels = filter.split('/')
  const topicLevels = topic.split('/')
  for (let i = 0; i < filterLevels.length; i++) {
    const f = filterLevels[i]
    if (f === '#') return true
    if (i >= topicLevels.length) return false
    if (f !== '+' && f !== topicLevels[i]) return false
  }
  return filterLevels.length === topicLevels.length
}

interface ConnectionSession {
  connKey: string
  client: MqttClient
  connected: boolean
  subscriptions: Map<number, AbsSubscription>
}

export default class MqttClientManager {
  private static readonly _instance = new MqttClientManager()
  static instance(): MqttClientManager {
    return this._instance
  }

  // True 1:1 mapping: 1 Connection -> 1 MqttClient -> N Subscriptions
  private readonly sessions = new Map<string, ConnectionSession>()
  // Fast reverse lookup: subscriptionId -> connKey
  private readonly subToConn = new Map<number, string>()

  private emitStatus(evt: ConnectionStatusEvent): void {
    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed()) {
        win.webContents.send('mqtt-status', evt)
      }
    }
  }

  private emitMessage(msg: IMqttMessage): void {
    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed()) {
        win.webContents.send('mqtt-message', msg)
      }
    }
  }

  async connectConnection(payload: MqttConnectConnPayload): Promise<void> {
    const { connKey } = payload
    const existing = this.sessions.get(connKey)
    if (existing && existing.connected) {
      for (const subId of existing.subscriptions.keys()) {
        this.emitStatus({ subscriptionId: subId, state: 'connected' })
      }
      return
    }
    if (existing) {
      await this.disconnectConnection(connKey)
    }

    const url = `${payload.protocol}://${payload.host}:${payload.port}`
    const opts: IClientOptions = {
      clientId: payload.clientId?.trim() || `mqtt-shake-${Math.random().toString(16).slice(2, 10)}`,
      clean: payload.cleanSession ?? true,
      keepalive: payload.keepalive || 60,
      reconnectPeriod: 0, // Managed explicitly by UI retry/cancel controls
      connectTimeout: 8000,
      rejectUnauthorized: payload.rejectUnauthorized ?? false
    }
    if (payload.username) opts.username = payload.username
    if (payload.password) opts.password = payload.password

    const client = mqtt.connect(url, opts)
    const session: ConnectionSession = {
      connKey,
      client,
      connected: false,
      subscriptions: new Map()
    }
    this.sessions.set(connKey, session)

    // Re-attach any subscriptions already mapped to this connKey
    for (const [subId, mappedKey] of this.subToConn.entries()) {
      if (mappedKey === connKey) {
        const sub = await SubscriptionService.instance().findById(subId)
        if (sub) session.subscriptions.set(subId, sub)
      }
    }

    for (const subId of session.subscriptions.keys()) {
      this.emitStatus({ subscriptionId: subId, state: 'connecting' })
    }

    await new Promise<void>((resolve, reject) => {
      let settled = false

      client.on('connect', () => {
        session.connected = true
        for (const [subId, sub] of session.subscriptions.entries()) {
          client.subscribe(sub.topic, { qos: sub.qos }, (err) => {
            if (err) {
              this.emitStatus({ subscriptionId: subId, state: 'error', error: `Subscribe failed: ${err.message}` })
            } else {
              this.emitStatus({ subscriptionId: subId, state: 'connected' })
            }
          })
        }
        if (!settled) {
          settled = true
          resolve()
        }
      })

      client.on('error', (err) => {
        for (const subId of session.subscriptions.keys()) {
          this.emitStatus({ subscriptionId: subId, state: 'error', error: err.message })
        }
        if (!settled) {
          settled = true
          void this.disconnectConnection(connKey).finally(() => reject(err))
        }
      })

      client.on('close', () => {
        if (this.sessions.get(connKey) === session) {
          session.connected = false
          for (const subId of session.subscriptions.keys()) {
            this.emitStatus({ subscriptionId: subId, state: 'disconnected' })
          }
        }
        if (!settled) {
          settled = true
          reject(new Error('Connection closed before establishing'))
        }
      })

      client.on('message', async (topic, payloadBuf, packet) => {
        // Fan out the single incoming packet to ALL matching subscriptions on this connection
        for (const [subId, sub] of session.subscriptions.entries()) {
          if (matchMqttTopic(sub.topic, topic)) {
            const msg = await this.buildIncomingMessage(
              subId,
              topic,
              payloadBuf,
              sub.payloadType,
              packet.qos as 0 | 1 | 2,
              Boolean(packet.retain),
              sub.gpbSchemaId,
              sub.gpbMessageType
            )
            this.emitMessage(msg)
          }
        }
      })
    })
  }

  async addSubscription(connKey: string, subscriptionId: number): Promise<void> {
    const sub = await SubscriptionService.instance().findById(subscriptionId)
    if (!sub) {
      throw new Error(`Subscription #${subscriptionId} not found`)
    }
    this.subToConn.set(subscriptionId, connKey)

    const session = this.sessions.get(connKey)
    if (!session) {
      this.emitStatus({ subscriptionId, state: 'disconnected' })
      return
    }

    session.subscriptions.set(subscriptionId, sub)

    if (session.connected && session.client.connected) {
      await new Promise<void>((resolve, reject) => {
        session.client.subscribe(sub.topic, { qos: sub.qos }, (err) => {
          if (err) {
            this.emitStatus({ subscriptionId, state: 'error', error: `Subscribe failed: ${err.message}` })
            reject(err)
          } else {
            this.emitStatus({ subscriptionId, state: 'connected' })
            resolve()
          }
        })
      })
    } else {
      this.emitStatus({ subscriptionId, state: 'connecting' })
    }
  }

  async removeSubscription(connKey: string, subscriptionId: number): Promise<void> {
    this.subToConn.delete(subscriptionId)
    const session = this.sessions.get(connKey)
    if (!session) {
      this.emitStatus({ subscriptionId, state: 'disconnected' })
      return
    }

    const removed = session.subscriptions.get(subscriptionId)
    session.subscriptions.delete(subscriptionId)
    this.emitStatus({ subscriptionId, state: 'disconnected' })

    if (removed && session.connected && session.client.connected) {
      const stillUsed = Array.from(session.subscriptions.values()).some((s) => s.topic === removed.topic)
      if (!stillUsed) {
        await new Promise<void>((resolve) => {
          session.client.unsubscribe(removed.topic, () => resolve())
        })
      }
    }
  }

  async disconnectConnection(connKey: string): Promise<void> {
    const session = this.sessions.get(connKey)
    if (!session) return
    this.sessions.delete(connKey)
    session.connected = false
    const subIds = Array.from(session.subscriptions.keys())
    await new Promise<void>((resolve) => {
      session.client.end(true, () => resolve())
    })
    for (const subId of subIds) {
      this.emitStatus({ subscriptionId: subId, state: 'disconnected' })
    }
  }

  // Backward-compatible shims for single-sub callers
  async connect(subscriptionId: number): Promise<void> {
    const sub = await SubscriptionService.instance().findById(subscriptionId)
    if (!sub) throw new Error(`Subscription #${subscriptionId} not found`)
    const connKey = `${sub.protocol}://${sub.host}:${sub.port}|${sub.username || ''}`
    this.subToConn.set(subscriptionId, connKey)
    const session = this.sessions.get(connKey)
    if (session && session.connected) {
      await this.addSubscription(connKey, subscriptionId)
      return
    }
    await this.connectConnection({
      action: 'mqtt-conn-connect',
      connKey,
      protocol: sub.protocol,
      host: sub.host,
      port: sub.port,
      clientId: sub.clientId || '',
      username: sub.username || '',
      password: sub.password || '',
      cleanSession: sub.cleanSession,
      keepalive: sub.keepalive,
      rejectUnauthorized: sub.rejectUnauthorized
    })
  }

  async disconnect(subscriptionId: number): Promise<void> {
    const connKey = this.subToConn.get(subscriptionId)
    if (connKey) {
      await this.removeSubscription(connKey, subscriptionId)
    }
  }

  private async buildIncomingMessage(
    subscriptionId: number,
    topic: string,
    buf: Buffer,
    format: PayloadFormat,
    qos: 0 | 1 | 2,
    retain: boolean,
    gpbSchemaId?: number | null,
    gpbMessageType?: string
  ): Promise<IMqttMessage> {
    const rawText = buf.toString('utf-8')
    const rawHex = bufferToHex(buf)
    const rawBase64 = buf.toString('base64')
    let parsedJson: string | undefined
    let decodeError: string | undefined

    if (format === 'gpb') {
      if (gpbSchemaId && gpbMessageType) {
        try {
          parsedJson = await GpbManager.instance().decodeBuffer(gpbSchemaId, gpbMessageType, buf)
        } catch (err) {
          decodeError = (err as Error).message
        }
      } else {
        decodeError = 'No GPB schema or message type configured'
      }
    } else if (format === 'json') {
      try {
        parsedJson = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch (err) {
        decodeError = `Invalid JSON: ${(err as Error).message}`
      }
    }

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      subscriptionId,
      topic,
      qos,
      retain,
      timestamp: Date.now(),
      sizeBytes: buf.length,
      format,
      rawText,
      rawHex,
      rawBase64,
      parsedJson,
      decodeError,
      direction: 'in'
    }
  }

  async publish(payload: MqttPublishPayload): Promise<IMqttMessage> {
    const connKey = this.subToConn.get(payload.subscriptionId)
    const session = connKey ? this.sessions.get(connKey) : undefined
    if (!session || !session.client.connected) {
      throw new Error('MQTT connection is not open')
    }

    let buf: Buffer
    let parsedJson: string | undefined

    if (payload.format === 'gpb') {
      if (!payload.gpbSchemaId || !payload.gpbMessageType) {
        throw new Error('GPB schema and message type are required for GPB publish')
      }
      const encoded = await GpbManager.instance().encodeFromJson(
        payload.gpbSchemaId,
        payload.gpbMessageType,
        payload.payload
      )
      buf = encoded.buffer
      parsedJson = JSON.stringify(JSON.parse(payload.payload), null, 2)
    } else if (payload.format === 'hex') {
      const clean = payload.payload.replace(/[^0-9a-fA-F]/g, '')
      if (clean.length % 2 !== 0) {
        throw new Error('Hex payload must have an even number of characters')
      }
      buf = Buffer.from(clean, 'hex')
    } else if (payload.format === 'json') {
      const parsed = JSON.parse(payload.payload)
      parsedJson = JSON.stringify(parsed, null, 2)
      buf = Buffer.from(JSON.stringify(parsed), 'utf-8')
    } else {
      buf = Buffer.from(payload.payload, 'utf-8')
    }

    await new Promise<void>((resolve, reject) => {
      session.client.publish(payload.topic, buf, { qos: payload.qos, retain: payload.retain }, (err) => {
        if (err) reject(err)
        else resolve()
      })
    })

    const outMsg: IMqttMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      subscriptionId: payload.subscriptionId,
      topic: payload.topic,
      qos: payload.qos,
      retain: payload.retain,
      timestamp: Date.now(),
      sizeBytes: buf.length,
      format: payload.format,
      rawText: buf.toString('utf-8'),
      rawHex: bufferToHex(buf),
      rawBase64: buf.toString('base64'),
      parsedJson,
      direction: 'out'
    }
    this.emitMessage(outMsg)
    return outMsg
  }

  async disconnectAll(): Promise<void> {
    const keys = Array.from(this.sessions.keys())
    await Promise.all(keys.map((k) => this.disconnectConnection(k).catch(() => {})))
  }
}
