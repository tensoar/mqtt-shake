import Identifiable from './Identifiable'
import { GpbBytesMode, GpbEnumMode, GpbLongMode } from '../types'

export default interface AbsAppSetting extends Identifiable {
  maxMessagesPerSub: number
  primaryColor: string
  gpbLongs: GpbLongMode
  gpbEnums: GpbEnumMode
  gpbDefaults: boolean
  gpbBytes: GpbBytesMode
  gpbConvertTs: boolean
}
