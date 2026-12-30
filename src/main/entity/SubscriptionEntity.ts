import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'
import AbsSubscription from '@shared/entity/AbsSubscription'
import { MqttProtocol, MqttQoS, PayloadFormat } from '@shared/types'

@Entity('mqtt_subscription')
export default class SubscriptionEntity implements AbsSubscription {
  @PrimaryGeneratedColumn()
  id?: number

  @Column({ type: 'text', default: '' })
  note!: string

  @Column({ type: 'text', default: 'mqtt' })
  protocol!: MqttProtocol

  @Column({ type: 'text', default: '127.0.0.1' })
  host!: string

  @Column({ type: 'integer', default: 1883 })
  port!: number

  @Column({ type: 'text', default: '#' })
  topic!: string

  @Column({ type: 'integer', default: 1 })
  qos!: MqttQoS

  @Column({ name: 'client_id', type: 'text', default: '' })
  clientId!: string

  @Column({ type: 'text', default: '' })
  username!: string

  @Column({ type: 'text', default: '' })
  password!: string

  @Column({ name: 'clean_session', type: 'integer', default: 1 })
  cleanSession!: boolean

  @Column({ type: 'integer', default: 60 })
  keepalive!: number

  @Column({ name: 'reject_unauthorized', type: 'integer', default: 1 })
  rejectUnauthorized!: boolean

  @Column({ name: 'payload_type', type: 'text', default: 'json' })
  payloadType!: PayloadFormat

  @Column({ name: 'gpb_schema_id', type: 'integer', nullable: true })
  gpbSchemaId?: number | null

  @Column({ name: 'gpb_message_type', type: 'text', default: '' })
  gpbMessageType!: string

  @Column({ name: 'created_at', type: 'integer', default: 0 })
  createdAt?: number
}
