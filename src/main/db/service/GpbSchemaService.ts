import AbsGpbSchema from '@shared/entity/AbsGpbSchema'
import IGpbSchemaService from '@shared/service/IGpbSchemaService'
import GpbSchemaEntity from '@main/entity/GpbSchemaEntity'
import BaseService from './BaseService'

export default class GpbSchemaService
  extends BaseService<AbsGpbSchema, GpbSchemaEntity>
  implements IGpbSchemaService
{
  private static readonly _instance = new GpbSchemaService()
  static instance(): GpbSchemaService {
    return this._instance
  }

  protected getEntityTarget() {
    return GpbSchemaEntity
  }
}
