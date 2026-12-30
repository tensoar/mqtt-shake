import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'
import AbsBrokerConfig from '@shared/entity/AbsBrokerConfig'

@Entity('mqtt_broker')
export default class BrokerConfigEntity implements AbsBrokerConfig {
  @PrimaryGeneratedColumn()
  id?: number

  @Column({ type: 'text', default: '' })
  name!: string

  @Column({ type: 'text', default: '0.0.0.0' })
  host!: string

  @Column({ type: 'integer', default: 1883 })
  port!: number

  @Column({ name: 'auth_enabled', type: 'integer', default: 0 })
  authEnabled!: boolean

  @Column({ type: 'text', default: '' })
  username!: string

  @Column({ type: 'text', default: '' })
  password!: string

  @Column({ name: 'allow_anonymous', type: 'integer', default: 1 })
  allowAnonymous!: boolean

  @Column({ name: 'auto_start', type: 'integer', default: 0 })
  autoStart!: boolean

  @Column({ type: 'text', default: '' })
  description!: string
}
