import Identifiable from './Identifiable'

export default interface AbsGpbSchema extends Identifiable {
  note: string
  name: string
  sourceType: 'file' | 'inline'
  filePath: string
  content: string
  description: string
  updatedAt: number
}
