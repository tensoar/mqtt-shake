import AbsBrokerConfig from '@shared/entity/AbsBrokerConfig'
import IBrokerConfigService from '@shared/service/IBrokerConfigService'
import BrokerConfigEntity from '@main/entity/BrokerConfigEntity'
import BaseService from './BaseService'

export default class BrokerConfigService
  extends BaseService<AbsBrokerConfig, BrokerConfigEntity>
  implements IBrokerConfigService
{
  private static readonly _instance = new BrokerConfigService()
  static instance(): BrokerConfigService {
    return this._instance
  }

  protected getEntityTarget() {
    return BrokerConfigEntity
  }

  protected normalizeRow(row: BrokerConfigEntity): AbsBrokerConfig {
    return {
      ...row,
      authEnabled: Boolean(row.authEnabled),
      allowAnonymous: Boolean(row.allowAnonymous),
      autoStart: Boolean(row.autoStart)
    }
  }
}
