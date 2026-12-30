import net from 'net'
import { BrowserWindow } from 'electron'
import Aedes, { Client } from 'aedes'
import BrokerConfigService from '@main/db/service/BrokerConfigService'
import { BrokerClientInfo, BrokerLogEntry, BrokerRuntimeStatus } from '@shared/types'

interface RunningBroker {
  brokerId: number
  aedes: Aedes
  server: net.Server
  status: BrokerRuntimeStatus
  clientMap: Map<string, BrokerClientInfo>
}

const MAX_LOGS = 120

export default class BrokerServerManager {
  private static readonly _instance = new BrokerServerManager()
  static instance(): BrokerServerManager {
    return this._instance
  }

  private readonly running = new Map<number, RunningBroker>()
  private readonly lastStatus = new Map<number, BrokerRuntimeStatus>()

  private emitStatus(status: BrokerRuntimeStatus): void {
    this.lastStatus.set(status.brokerId, status)
    const snapshot: BrokerRuntimeStatus = {
      ...status,
      clients: [...status.clients],
      logs: [...status.logs]
    }
    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed()) {
        win.webContents.send('broker-status', snapshot)
      }
    }
  }

  private appendLog(
    status: BrokerRuntimeStatus,
    level: BrokerLogEntry['level'],
    event: BrokerLogEntry['event'],
    message: string
  ): void {
    status.logs.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      level,
      event,
      message
    })
    if (status.logs.length > MAX_LOGS) {
      status.logs.length = MAX_LOGS
    }
  }

  async start(brokerId: number): Promise<BrokerRuntimeStatus> {
    if (this.running.has(brokerId)) {
      return this.running.get(brokerId)!.status
    }
    const config = await BrokerConfigService.instance().findById(brokerId)
    if (!config) {
      throw new Error(`Broker configuration #${brokerId} not found`)
    }

    const aedes = new Aedes({ id: `mqtt-shake-broker-${brokerId}` })
    const server = net.createServer(aedes.handle)
    const clientMap = new Map<string, BrokerClientInfo>()
    const status: BrokerRuntimeStatus = {
      brokerId,
      running: false,
      port: config.port,
      host: config.host || '0.0.0.0',
      connectedClients: 0,
      messagesReceived: 0,
      messagesPublished: 0,
      clients: [],
      logs: []
    }

    if (config.authEnabled) {
      aedes.authenticate = (_client: Client, username, password, callback) => {
        const user = username || ''
        const pass = password ? password.toString() : ''
        if (!user && config.allowAnonymous) {
          return callback(null, true)
        }
        if (user === config.username && pass === config.password) {
          return callback(null, true)
        }
        this.appendLog(status, 'warn', 'auth_fail', `Auth failed for user "${user || '(anonymous)'}"`)
        this.emitStatus(status)
        const err = new Error('Auth error') as Error & { returnCode?: number }
        err.returnCode = 4
        return callback(err, false)
      }
    }

    aedes.on('client', (client) => {
      const sock = (client as unknown as { conn?: net.Socket }).conn
      const info: BrokerClientInfo = {
        id: client.id,
        remoteAddress: sock?.remoteAddress || 'unknown',
        connectedAt: Date.now()
      }
      clientMap.set(client.id, info)
      status.clients = Array.from(clientMap.values())
      status.connectedClients = status.clients.length
      this.appendLog(status, 'info', 'connect', `Client connected: ${client.id} (${info.remoteAddress})`)
      this.emitStatus(status)
    })

    aedes.on('clientDisconnect', (client) => {
      clientMap.delete(client.id)
      status.clients = Array.from(clientMap.values())
      status.connectedClients = status.clients.length
      this.appendLog(status, 'info', 'disconnect', `Client disconnected: ${client.id}`)
      this.emitStatus(status)
    })

    aedes.on('subscribe', (subscriptions, client) => {
      const topics = subscriptions.map((s) => s.topic).join(', ')
      this.appendLog(status, 'info', 'subscribe', `${client?.id || 'system'} subscribed to [${topics}]`)
      this.emitStatus(status)
    })

    aedes.on('publish', (packet, client) => {
      if (packet.topic.startsWith('$SYS/')) return
      if (client) {
        status.messagesReceived += 1
        this.appendLog(
          status,
          'info',
          'publish',
          `${client.id} -> ${packet.topic} (${packet.payload?.length ?? 0}B, QoS ${packet.qos})`
        )
      } else {
        status.messagesPublished += 1
      }
      this.emitStatus(status)
    })

    await new Promise<void>((resolve, reject) => {
      const onError = (err: NodeJS.ErrnoException) => {
        status.running = false
        status.error = err.code === 'EADDRINUSE' ? `Port ${config.port} is already in use` : err.message
        this.appendLog(status, 'error', 'error', status.error)
        this.emitStatus(status)
        aedes.close(() => {})
        reject(new Error(status.error))
      }

      server.once('error', onError)
      server.listen(config.port, config.host || '0.0.0.0', () => {
        server.removeListener('error', onError)
        status.running = true
        status.startedAt = Date.now()
        status.error = undefined
        this.appendLog(
          status,
          'info',
          'start',
          `Broker "${config.name}" listening on ${status.host}:${status.port}`
        )
        this.running.set(brokerId, { brokerId, aedes, server, status, clientMap })
        this.emitStatus(status)
        resolve()
      })
    })

    return status
  }

  async stop(brokerId: number): Promise<BrokerRuntimeStatus> {
    const entry = this.running.get(brokerId)
    if (!entry) {
      const prev = this.lastStatus.get(brokerId)
      const stopped: BrokerRuntimeStatus = prev
        ? { ...prev, running: false, connectedClients: 0, clients: [] }
        : {
            brokerId,
            running: false,
            port: 0,
            host: '0.0.0.0',
            connectedClients: 0,
            messagesReceived: 0,
            messagesPublished: 0,
            clients: [],
            logs: []
          }
      this.emitStatus(stopped)
      return stopped
    }

    await new Promise<void>((resolve) => {
      entry.server.close(() => {
        entry.aedes.close(() => resolve())
      })
    })

    this.running.delete(brokerId)
    entry.clientMap.clear()
    entry.status.running = false
    entry.status.connectedClients = 0
    entry.status.clients = []
    this.appendLog(entry.status, 'info', 'stop', `Broker stopped on port ${entry.status.port}`)
    this.emitStatus(entry.status)
    return entry.status
  }

  async restart(brokerId: number): Promise<BrokerRuntimeStatus> {
    await this.stop(brokerId)
    return this.start(brokerId)
  }

  listStatuses(): BrokerRuntimeStatus[] {
    return Array.from(this.lastStatus.values())
  }

  async autoStartConfigured(): Promise<void> {
    const configs = await BrokerConfigService.instance().findAll()
    for (const cfg of configs) {
      if (cfg.autoStart && cfg.id) {
        this.start(cfg.id).catch((err) => {
          console.error(`Auto-start broker #${cfg.id} failed:`, err)
        })
      }
    }
  }

  async stopAll(): Promise<void> {
    const ids = Array.from(this.running.keys())
    await Promise.all(ids.map((id) => this.stop(id).catch(() => {})))
  }
}
