import Identifiable from '@shared/entity/Identifiable'
import IBaseService from '@shared/service/IBaseService'

export default class ServiceProxy {
  static get<T extends IBaseService<Identifiable>>(serviceName: string): T {
    return new Proxy({} as T, {
      get:
        (_target, prop: string) =>
        (...args: unknown[]) => {
          return window.api.callService(serviceName, prop, ...args)
        }
    })
  }
}
