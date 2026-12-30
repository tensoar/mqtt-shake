import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import {
  DEFAULT_GPB_DECODE_OPTIONS,
  DEFAULT_MAX_MESSAGES,
  DEFAULT_RETRY_INTERVAL_SEC,
  DEFAULT_RETRY_MAX,
  DEFAULT_SUB_HISTORY_LIMIT
} from '@shared/constants'
import { GpbDecodeOptions } from '@shared/types'

interface SettingsState {
  maxMessagesPerSub: number
  maxSubHistory: number
  saveDir: string
  mqttRetryMax: number
  mqttRetryIntervalSec: number
  gpbOptions: GpbDecodeOptions
  settingsModalOpen: boolean
}

const initialState: SettingsState = {
  maxMessagesPerSub: DEFAULT_MAX_MESSAGES,
  maxSubHistory: DEFAULT_SUB_HISTORY_LIMIT,
  saveDir: '',
  mqttRetryMax: DEFAULT_RETRY_MAX,
  mqttRetryIntervalSec: DEFAULT_RETRY_INTERVAL_SEC,
  gpbOptions: { ...DEFAULT_GPB_DECODE_OPTIONS },
  settingsModalOpen: false
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setMaxMessagesPerSub(state, action: PayloadAction<number>) {
      state.maxMessagesPerSub = Math.max(50, Math.min(20000, action.payload || DEFAULT_MAX_MESSAGES))
    },
    setMaxSubHistory(state, action: PayloadAction<number>) {
      state.maxSubHistory = Math.max(10, Math.min(5000, action.payload || DEFAULT_SUB_HISTORY_LIMIT))
    },
    setSaveDir(state, action: PayloadAction<string>) {
      state.saveDir = action.payload
    },
    setMqttRetryMax(state, action: PayloadAction<number>) {
      state.mqttRetryMax = Math.max(0, Math.min(20, Number.isFinite(action.payload) ? action.payload : DEFAULT_RETRY_MAX))
    },
    setMqttRetryIntervalSec(state, action: PayloadAction<number>) {
      state.mqttRetryIntervalSec = Math.max(1, Math.min(60, action.payload || DEFAULT_RETRY_INTERVAL_SEC))
    },
    setGpbOptions(state, action: PayloadAction<Partial<GpbDecodeOptions>>) {
      state.gpbOptions = { ...state.gpbOptions, ...action.payload }
    },
    setSettingsModalOpen(state, action: PayloadAction<boolean>) {
      state.settingsModalOpen = action.payload
    }
  }
})

export const {
  setMaxMessagesPerSub,
  setMaxSubHistory,
  setSaveDir,
  setMqttRetryMax,
  setMqttRetryIntervalSec,
  setGpbOptions,
  setSettingsModalOpen
} = settingsSlice.actions
export default settingsSlice.reducer
