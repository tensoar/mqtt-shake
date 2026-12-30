import { ServiceName } from '@shared/service/Constants'
import IAppSettingService from '@shared/service/IAppSettingService'
import IBrokerConfigService from '@shared/service/IBrokerConfigService'
import IGpbSchemaService from '@shared/service/IGpbSchemaService'
import ISubscriptionService from '@shared/service/ISubscriptionService'
import { BrokerRuntimeStatus, GpbDecodeOptions } from '@shared/types'
import { AppLocale } from '../i18n/translations'
import ServiceProxy from '../util/ServiceProxy'
import { setBrokerConfigs, setBrokerStatuses } from './slice/BrokerSlice'
import { setGpbSchemas } from './slice/GpbSlice'
import { setLocale } from './slice/LocaleSlice'
import {
  setGpbOptions,
  setMaxMessagesPerSub,
  setMaxSubHistory,
  setMqttRetryIntervalSec,
  setMqttRetryMax,
  setSaveDir
} from './slice/SettingsSlice'
import { setSubscriptions } from './slice/SubscriptionSlice'
import { setPrimaryColor, setThemeMode, ThemeMode } from './slice/ThemeSlice'
import { AppDispatch } from './store'

export const subscriptionService = ServiceProxy.get<ISubscriptionService>(ServiceName.SUBSCRIPTION_SERVICE)
export const gpbSchemaService = ServiceProxy.get<IGpbSchemaService>(ServiceName.GPB_SCHEMA_SERVICE)
export const brokerConfigService = ServiceProxy.get<IBrokerConfigService>(ServiceName.BROKER_CONFIG_SERVICE)
export const appSettingService = ServiceProxy.get<IAppSettingService>(ServiceName.APP_SETTING_SERVICE)

export async function bootstrapApp(dispatch: AppDispatch): Promise<void> {
  const [schemas, brokers, settings, brokerRes, defaultDirRes] = await Promise.all([
    gpbSchemaService.findAll(),
    brokerConfigService.findAll(),
    appSettingService.getAllMap(),
    window.api.callAction<BrokerRuntimeStatus[]>({ action: 'broker-list-status' }),
    window.api.callAction<string>({ action: 'get-default-save-dir' })
  ])

  // Do NOT auto-load historical subscriptions under Connections on startup;
  // Connections start clean and users pick past topics via the multi-select History modal.
  dispatch(setSubscriptions([]))
  dispatch(setGpbSchemas(schemas))
  dispatch(setBrokerConfigs(brokers))
  if (brokerRes.success && brokerRes.data) {
    dispatch(setBrokerStatuses(brokerRes.data))
  }

  if (settings.locale === 'en' || settings.locale === 'zh') {
    dispatch(setLocale(settings.locale as AppLocale))
  }
  if (settings.themeMode === 'dark' || settings.themeMode === 'light') {
    dispatch(setThemeMode(settings.themeMode as ThemeMode))
  }
  if (typeof settings.primaryColor === 'string') {
    dispatch(setPrimaryColor(settings.primaryColor))
  }
  if (settings.maxMessagesPerSub) {
    const parsed = Number(settings.maxMessagesPerSub)
    if (!Number.isNaN(parsed)) dispatch(setMaxMessagesPerSub(parsed))
  }
  if (settings.maxSubHistory) {
    const parsedH = Number(settings.maxSubHistory)
    if (!Number.isNaN(parsedH)) dispatch(setMaxSubHistory(parsedH))
  }
  if (settings.saveDir) {
    dispatch(setSaveDir(settings.saveDir))
  } else if (defaultDirRes.success && defaultDirRes.data) {
    dispatch(setSaveDir(defaultDirRes.data))
  }
  if (settings.mqttRetryMax !== undefined) {
    const parsedR = Number(settings.mqttRetryMax)
    if (!Number.isNaN(parsedR)) dispatch(setMqttRetryMax(parsedR))
  }
  if (settings.mqttRetryIntervalSec) {
    const parsedI = Number(settings.mqttRetryIntervalSec)
    if (!Number.isNaN(parsedI)) dispatch(setMqttRetryIntervalSec(parsedI))
  }
  if (settings.gpbOptions) {
    try {
      const opts = JSON.parse(settings.gpbOptions) as Partial<GpbDecodeOptions>
      dispatch(setGpbOptions(opts))
    } catch {
      // ignore malformed stored JSON
    }
  }
}

export async function persistSetting(key: string, value: string): Promise<void> {
  await appSettingService.setValue(key, value)
}
