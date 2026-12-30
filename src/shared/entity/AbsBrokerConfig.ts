import Identifiable from './Identifiable'

export default interface AbsBrokerConfig extends Identifiable {
  name: string
  host: string
  port: number
  authEnabled: boolean
  username: string
  password: string
  allowAnonymous: boolean
  autoStart: boolean
  description: string
}
