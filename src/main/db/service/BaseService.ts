import { EntityTarget, ObjectLiteral } from 'typeorm'
import Identifiable from '@shared/entity/Identifiable'
import IBaseService from '@shared/service/IBaseService'
import DataSourceManager from '../DataSourceManager'

export default abstract class BaseService<
  T extends Identifiable,
  E extends Identifiable & ObjectLiteral
> implements IBaseService<T>
{
  protected abstract getEntityTarget(): EntityTarget<E>

  async findAll(): Promise<T[]> {
    const repo = DataSourceManager.getRepository(this.getEntityTarget())
    const rows = await repo.find()
    return rows.map((r) => this.normalizeRow(r))
  }

  async findById(id: number): Promise<T | null> {
    const repo = DataSourceManager.getRepository(this.getEntityTarget())
    const row = await repo.findOneBy({ id } as never)
    return row ? this.normalizeRow(row) : null
  }

  async save(entity: Partial<T>): Promise<T> {
    const repo = DataSourceManager.getRepository(this.getEntityTarget())
    const saved = await repo.save(entity as unknown as E)
    return this.normalizeRow(saved)
  }

  async removeById(id: number): Promise<boolean> {
    const repo = DataSourceManager.getRepository(this.getEntityTarget())
    const result = await repo.delete(id)
    return (result.affected ?? 0) > 0
  }

  async remove(id: number): Promise<boolean> {
    return this.removeById(id)
  }

  protected normalizeRow(row: E): T {
    return { ...row } as unknown as T
  }
}
