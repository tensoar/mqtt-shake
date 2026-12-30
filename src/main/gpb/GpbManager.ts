import fs from 'fs'
import path from 'path'
import * as protobuf from 'protobufjs'
import GpbSchemaService from '@main/db/service/GpbSchemaService'
import AppSettingService from '@main/db/service/AppSettingService'
import {
  GpbDecodeOptions,
  GpbFieldInfo,
  GpbMessageTypeInfo,
  GpbSchemaInspection
} from '@shared/types'

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && !(v instanceof Uint8Array)
}

function bufferToHex(buf: Uint8Array): string {
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ')
}

function hexToBuffer(hex: string): Buffer {
  const clean = hex.replace(/[^0-9a-fA-F]/g, '')
  if (clean.length % 2 !== 0) {
    throw new Error('Hex string must have an even number of characters')
  }
  return Buffer.from(clean, 'hex')
}

export default class GpbManager {
  private static readonly _instance = new GpbManager()
  static instance(): GpbManager {
    return this._instance
  }

  private readonly rootCache = new Map<number, { updatedAt: number; root: protobuf.Root }>()

  invalidateCache(schemaId: number): void {
    this.rootCache.delete(schemaId)
  }

  private parseSource(filePath?: string, content?: string): protobuf.Root {
    if (content && content.trim().length > 0) {
      const clean = content.replace(/^\uFEFF/, '')
      const parsed = protobuf.parse(clean, { keepCase: true })
      return parsed.root
    }
    if (filePath && filePath.trim().length > 0) {
      const resolved = path.resolve(filePath.trim())
      if (!fs.existsSync(resolved)) {
        throw new Error(`Proto file not found: ${resolved}`)
      }
      const raw = fs.readFileSync(resolved, 'utf-8').replace(/^\uFEFF/, '')
      const parsed = protobuf.parse(raw, { keepCase: true })
      return parsed.root
    }
    throw new Error('Either proto content or file path must be provided')
  }

  async getRootBySchemaId(schemaId: number): Promise<protobuf.Root> {
    const schema = await GpbSchemaService.instance().findById(schemaId)
    if (!schema) {
      throw new Error(`GPB schema #${schemaId} not found`)
    }
    const cached = this.rootCache.get(schemaId)
    if (cached && cached.updatedAt === schema.updatedAt) {
      return cached.root
    }
    const root =
      schema.sourceType === 'inline' || schema.content.trim().length > 0
        ? this.parseSource(undefined, schema.content)
        : this.parseSource(schema.filePath, undefined)

    this.rootCache.set(schemaId, { updatedAt: schema.updatedAt, root })
    return root
  }

  private collectTypes(
    ns: protobuf.NamespaceBase,
    prefix: string,
    messageTypes: GpbMessageTypeInfo[],
    enums: Array<{ fullName: string; values: Record<string, number> }>
  ): void {
    if (!ns.nested) return
    for (const [key, obj] of Object.entries(ns.nested)) {
      const fullName = prefix ? `${prefix}.${key}` : key
      if (obj instanceof protobuf.Type) {
        const fields: GpbFieldInfo[] = obj.fieldsArray.map((f) => ({
          name: f.name,
          type: f.type,
          id: f.id,
          repeated: f.repeated,
          required: f.required,
          optional: f.optional,
          map: f.map,
          keyType: f instanceof protobuf.MapField ? f.keyType : undefined
        }))
        messageTypes.push({ fullName, name: obj.name, fields })
        this.collectTypes(obj, fullName, messageTypes, enums)
      } else if (obj instanceof protobuf.Enum) {
        enums.push({ fullName, values: { ...obj.values } })
      } else if (obj instanceof protobuf.Namespace) {
        this.collectTypes(obj, fullName, messageTypes, enums)
      }
    }
  }

  async inspect(params: {
    schemaId?: number
    filePath?: string
    content?: string
  }): Promise<GpbSchemaInspection> {
    try {
      const root = params.schemaId
        ? await this.getRootBySchemaId(params.schemaId)
        : this.parseSource(params.filePath, params.content)

      const messageTypes: GpbMessageTypeInfo[] = []
      const enums: Array<{ fullName: string; values: Record<string, number> }> = []
      this.collectTypes(root, '', messageTypes, enums)

      let packageName = ''
      if (messageTypes.length > 0 && messageTypes[0].fullName.includes('.')) {
        packageName = messageTypes[0].fullName.split('.').slice(0, -1).join('.')
      }

      return {
        valid: true,
        packageName,
        messageTypes,
        enums
      }
    } catch (err) {
      return {
        valid: false,
        error: (err as Error).message,
        packageName: '',
        messageTypes: [],
        enums: []
      }
    }
  }

  private async resolveDecodeOptions(override?: Partial<GpbDecodeOptions>): Promise<GpbDecodeOptions> {
    const s = await AppSettingService.instance().getSettings()
    return {
      longs: override?.longs ?? s.gpbLongs,
      enums: override?.enums ?? s.gpbEnums,
      defaults: override?.defaults ?? s.gpbDefaults,
      bytes: override?.bytes ?? s.gpbBytes,
      convertTs: override?.convertTs ?? s.gpbConvertTs
    }
  }

  /**
   * Recursively enhances decoded protobuf objects:
   * - Formats `bytes` fields as Hex when bytes mode is 'hex'
   * - Converts `ts` / `timestamp` Unix epoch fields (seconds or ms) into readable local strings
   */
  private transformDecodedObject(value: unknown, opts: GpbDecodeOptions, keyName?: string): unknown {
    if (value instanceof Uint8Array || Buffer.isBuffer(value)) {
      if (opts.bytes === 'hex') return bufferToHex(value)
      if (opts.bytes === 'array') return Array.from(value)
      return Buffer.from(value).toString('base64')
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.transformDecodedObject(item, opts, keyName))
    }

    if (isPlainObject(value)) {
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(value)) {
        out[k] = this.transformDecodedObject(v, opts, k)
      }
      return out
    }

    if (
      opts.convertTs &&
      keyName &&
      /^(ts|timestamp|created_at|updated_at|event_time)$/i.test(keyName)
    ) {
      let num: number | null = null
      if (typeof value === 'number' && Number.isFinite(value)) {
        num = value
      } else if (typeof value === 'string' && /^\d{10,13}$/.test(value)) {
        num = Number(value)
      }
      if (num !== null) {
        const ms = num < 1e12 && num > 1e9 ? num * 1000 : num
        if (ms > 946684800000 && ms < 4102444800000) {
          const d = new Date(ms)
          const pad = (n: number, len = 2) => String(n).padStart(len, '0')
          const formatted = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
            d.getHours()
          )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`
          return `${value} (${formatted})`
        }
      }
    }

    return value
  }

  async decodeBuffer(
    schemaId: number,
    messageType: string,
    buf: Buffer,
    overrideOpts?: Partial<GpbDecodeOptions>
  ): Promise<string> {
    const root = await this.getRootBySchemaId(schemaId)
    const type = root.lookupType(messageType)
    const opts = await this.resolveDecodeOptions(overrideOpts)

    const decoded = type.decode(buf)
    const obj = type.toObject(decoded, {
      longs: opts.longs === 'number' ? Number : String,
      enums: opts.enums === 'number' ? Number : String,
      bytes: opts.bytes === 'base64' ? String : opts.bytes === 'array' ? Array : Buffer,
      defaults: opts.defaults,
      arrays: true,
      objects: true,
      oneofs: true
    })

    const transformed = this.transformDecodedObject(obj, opts)
    return JSON.stringify(transformed, null, 2)
  }

  async encodeFromJson(
    schemaId: number,
    messageType: string,
    jsonText: string
  ): Promise<{ buffer: Buffer; hex: string; base64: string; sizeBytes: number }> {
    const root = await this.getRootBySchemaId(schemaId)
    const type = root.lookupType(messageType)

    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(jsonText)
    } catch (e) {
      throw new Error(`Invalid JSON payload: ${(e as Error).message}`)
    }

    const errMsg = type.verify(parsed)
    if (errMsg) {
      throw new Error(`GPB schema verification failed: ${errMsg}`)
    }

    const message = type.create(parsed)
    const buffer = Buffer.from(type.encode(message).finish())
    return {
      buffer,
      hex: bufferToHex(buffer),
      base64: buffer.toString('base64'),
      sizeBytes: buffer.length
    }
  }

  async decodeTextInput(
    schemaId: number,
    messageType: string,
    input: string,
    inputEncoding: 'hex' | 'base64',
    overrideOpts?: Partial<GpbDecodeOptions>
  ): Promise<string> {
    const buf = inputEncoding === 'hex' ? hexToBuffer(input) : Buffer.from(input.trim(), 'base64')
    return this.decodeBuffer(schemaId, messageType, buf, overrideOpts)
  }
}
