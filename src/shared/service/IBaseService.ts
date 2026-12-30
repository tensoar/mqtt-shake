import Identifiable from '../entity/Identifiable'

export default interface IBaseService<T extends Identifiable> {
  findAll(): Promise<T[]>
  findById(id: number): Promise<T | null>
  save(entity: Partial<T>): Promise<T>
  removeById(id: number): Promise<boolean>
  remove(id: number): Promise<boolean>
}
