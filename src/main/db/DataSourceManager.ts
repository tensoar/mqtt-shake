import 'reflect-metadata'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { DataSource, EntityTarget, ObjectLiteral, Repository } from 'typeorm'
import SubscriptionEntity from '@main/entity/SubscriptionEntity'
import GpbSchemaEntity from '@main/entity/GpbSchemaEntity'
import BrokerConfigEntity from '@main/entity/BrokerConfigEntity'
import AppSettingEntity from '@main/entity/AppSettingEntity'

const dataDir = path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), '.mqtt-shake')

export default class DataSourceManager {
  private static readonly ds = new DataSource({
    type: 'better-sqlite3',
    database: path.join(dataDir, 'mqtt-shake.db'),
    entities: [SubscriptionEntity, GpbSchemaEntity, BrokerConfigEntity, AppSettingEntity],
    synchronize: false,
    logging: false
  })

  static async initialize(): Promise<boolean> {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true })
      }
      await this.ds.initialize()
      await this.ds.query(`
        CREATE TABLE IF NOT EXISTS mqtt_subscription (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          note TEXT NOT NULL DEFAULT '',
          protocol TEXT NOT NULL DEFAULT 'mqtt',
          host TEXT NOT NULL DEFAULT '127.0.0.1',
          port INTEGER NOT NULL DEFAULT 1883,
          topic TEXT NOT NULL DEFAULT '#',
          qos INTEGER NOT NULL DEFAULT 1,
          client_id TEXT NOT NULL DEFAULT '',
          username TEXT NOT NULL DEFAULT '',
          password TEXT NOT NULL DEFAULT '',
          clean_session INTEGER NOT NULL DEFAULT 1,
          keepalive INTEGER NOT NULL DEFAULT 60,
          reject_unauthorized INTEGER NOT NULL DEFAULT 1,
          payload_type TEXT NOT NULL DEFAULT 'json',
          gpb_schema_id INTEGER,
          gpb_message_type TEXT NOT NULL DEFAULT '',
          created_at INTEGER NOT NULL DEFAULT 0
        );
      `)
      await this.ds.query(`
        CREATE TABLE IF NOT EXISTS gpb_schema (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          note TEXT NOT NULL DEFAULT '',
          name TEXT NOT NULL DEFAULT '',
          source_type TEXT NOT NULL DEFAULT 'file',
          file_path TEXT NOT NULL DEFAULT '',
          content TEXT NOT NULL DEFAULT '',
          description TEXT NOT NULL DEFAULT '',
          updated_at INTEGER NOT NULL DEFAULT 0
        );
      `)
      await this.ds.query(`
        CREATE TABLE IF NOT EXISTS mqtt_broker (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL DEFAULT '',
          host TEXT NOT NULL DEFAULT '0.0.0.0',
          port INTEGER NOT NULL DEFAULT 1883,
          auth_enabled INTEGER NOT NULL DEFAULT 0,
          username TEXT NOT NULL DEFAULT '',
          password TEXT NOT NULL DEFAULT '',
          allow_anonymous INTEGER NOT NULL DEFAULT 1,
          auto_start INTEGER NOT NULL DEFAULT 0,
          description TEXT NOT NULL DEFAULT ''
        );
      `)
      await this.ds.query(`
        CREATE TABLE IF NOT EXISTS app_setting (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          max_messages_per_sub INTEGER NOT NULL DEFAULT 10000,
          primary_color TEXT NOT NULL DEFAULT '',
          gpb_longs TEXT NOT NULL DEFAULT 'number',
          gpb_enums TEXT NOT NULL DEFAULT 'string',
          gpb_defaults INTEGER NOT NULL DEFAULT 1,
          gpb_bytes TEXT NOT NULL DEFAULT 'base64',
          gpb_convert_ts INTEGER NOT NULL DEFAULT 1
        );
      `)
      await this.ds.query(`
        CREATE TABLE IF NOT EXISTS kv_store (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `)
      return true
    } catch (err) {
      console.error('Initialize SQLite DB failed:', err)
      return false
    }
  }

  static getDataSource(): DataSource {
    return this.ds
  }

  static getRepository<T extends ObjectLiteral>(entity: EntityTarget<T>): Repository<T> {
    return this.ds.getRepository(entity)
  }
}
