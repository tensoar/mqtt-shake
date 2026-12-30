import AbsSubscription from '@shared/entity/AbsSubscription'
import ISubscriptionService from '@shared/service/ISubscriptionService'
import SubscriptionEntity from '@main/entity/SubscriptionEntity'
import BaseService from './BaseService'

export default class SubscriptionService
  extends BaseService<AbsSubscription, SubscriptionEntity>
  implements ISubscriptionService
{
  private static readonly _instance = new SubscriptionService()
  static instance(): SubscriptionService {
    return this._instance
  }

  protected getEntityTarget() {
    return SubscriptionEntity
  }

  protected normalizeRow(row: SubscriptionEntity): AbsSubscription {
    return {
      ...row,
      cleanSession: Boolean(row.cleanSession),
      rejectUnauthorized: Boolean(row.rejectUnauthorized)
    }
  }
}
