import IBaseService from './IBaseService'
import AbsAppSetting from '../entity/AbsAppSetting'

export default interface IAppSettingService extends IBaseService<AbsAppSetting> {
  getSettings(): Promise<AbsAppSetting>
  saveSettings(settings: Partial<AbsAppSetting>): Promise<AbsAppSetting>
  getAllMap(): Promise<Record<string, string>>
  setValue(key: string, value: string): Promise<void>
}
