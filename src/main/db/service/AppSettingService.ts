import AbsAppSetting from '@shared/entity/AbsAppSetting'
import IAppSettingService from '@shared/service/IAppSettingService'
import AppSettingEntity from '@main/entity/AppSettingEntity'
import { DEFAULT_GPB_DECODE_OPTIONS, DEFAULT_MAX_MESSAGES } from '@shared/constants'
import DataSourceManager from '../DataSourceManager'
import BaseService from './BaseService'

export default class AppSettingService
  extends BaseService<AbsAppSetting, AppSettingEntity>
  implements IAppSettingService
{
  private static readonly _instance = new AppSettingService()
  static instance(): AppSettingService {
    return this._instance
  }

  private kvInitialized = false

  protected getEntityTarget() {
    return AppSettingEntity
  }

  protected normalizeRow(row: AppSettingEntity): AbsAppSetting {
    return {
      ...row,
      gpbDefaults: Boolean(row.gpbDefaults),
      gpbConvertTs: Boolean(row.gpbConvertTs)
    }
  }

  private async ensureKvTable(): Promise<void> {
    if (this.kvInitialized) return
    const ds = DataSourceManager.getDataSource()
    await ds.query('CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
    this.kvInitialized = true
  }

  async getAllMap(): Promise<Record<string, string>> {
    await this.ensureKvTable()
    const ds = DataSourceManager.getDataSource()
    const rows: Array<{ key: string; value: string }> = await ds.query('SELECT key, value FROM kv_store')
    const map: Record<string, string> = {}
    for (const r of rows) {
      map[r.key] = r.value
    }
    return map
  }

  async setValue(key: string, value: string): Promise<void> {
    await this.ensureKvTable()
    const ds = DataSourceManager.getDataSource()
    await ds.query(
      'INSERT INTO kv_store (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      [key, value]
    )
  }

  async getSettings(): Promise<AbsAppSetting> {
    const all = await this.findAll()
    if (all.length > 0) return all[0]
    return this.save({
      maxMessagesPerSub: DEFAULT_MAX_MESSAGES,
      primaryColor: '',
      gpbLongs: DEFAULT_GPB_DECODE_OPTIONS.longs,
      gpbEnums: DEFAULT_GPB_DECODE_OPTIONS.enums,
      gpbDefaults: DEFAULT_GPB_DECODE_OPTIONS.defaults,
      gpbBytes: DEFAULT_GPB_DECODE_OPTIONS.bytes,
      gpbConvertTs: DEFAULT_GPB_DECODE_OPTIONS.convertTs
    })
  }

  async saveSettings(settings: Partial<AbsAppSetting>): Promise<AbsAppSetting> {
    const current = await this.getSettings()
    return this.save({ ...current, ...settings, id: current.id })
  }
}
