import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'
import AbsGpbSchema from '@shared/entity/AbsGpbSchema'

@Entity('gpb_schema')
export default class GpbSchemaEntity implements AbsGpbSchema {
  @PrimaryGeneratedColumn()
  id?: number

  @Column({ type: 'text', default: '' })
  note!: string

  @Column({ type: 'text', default: '' })
  name!: string

  @Column({ name: 'source_type', type: 'text', default: 'file' })
  sourceType!: 'file' | 'inline'

  @Column({ name: 'file_path', type: 'text', default: '' })
  filePath!: string

  @Column({ type: 'text', default: '' })
  content!: string

  @Column({ type: 'text', default: '' })
  description!: string

  @Column({ name: 'updated_at', type: 'integer', default: 0 })
  updatedAt!: number
}
