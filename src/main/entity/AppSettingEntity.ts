import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'
import AbsAppSetting from '@shared/entity/AbsAppSetting'
import { GpbBytesMode, GpbEnumMode, GpbLongMode } from '@shared/types'

@Entity('app_setting')
export default class AppSettingEntity implements AbsAppSetting {
  @PrimaryGeneratedColumn()
  id?: number

  @Column({ name: 'max_messages_per_sub', type: 'integer', default: 1000 })
  maxMessagesPerSub!: number

  @Column({ name: 'primary_color', type: 'text', default: '' })
  primaryColor!: string

  @Column({ name: 'gpb_longs', type: 'text', default: 'string' })
  gpbLongs!: GpbLongMode

  @Column({ name: 'gpb_enums', type: 'text', default: 'string' })
  gpbEnums!: GpbEnumMode

  @Column({ name: 'gpb_defaults', type: 'integer', default: 1 })
  gpbDefaults!: boolean

  @Column({ name: 'gpb_bytes', type: 'text', default: 'base64' })
  gpbBytes!: GpbBytesMode

  @Column({ name: 'gpb_convert_ts', type: 'integer', default: 1 })
  gpbConvertTs!: boolean
}
