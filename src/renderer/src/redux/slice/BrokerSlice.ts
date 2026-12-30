import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import AbsBrokerConfig from '@shared/entity/AbsBrokerConfig'
import { BrokerRuntimeStatus } from '@shared/types'

interface BrokerState {
  configs: AbsBrokerConfig[]
  statusMap: Record<number, BrokerRuntimeStatus>
  loading: boolean
}

const initialState: BrokerState = {
  configs: [],
  statusMap: {},
  loading: false
}

const brokerSlice = createSlice({
  name: 'brokers',
  initialState,
  reducers: {
    setBrokerConfigs(state, action: PayloadAction<AbsBrokerConfig[]>) {
      state.configs = action.payload
    },
    upsertBrokerConfig(state, action: PayloadAction<AbsBrokerConfig>) {
      const idx = state.configs.findIndex((b) => b.id === action.payload.id)
      if (idx >= 0) state.configs[idx] = action.payload
      else state.configs.push(action.payload)
    },
    removeBrokerConfig(state, action: PayloadAction<number>) {
      state.configs = state.configs.filter((b) => b.id !== action.payload)
      delete state.statusMap[action.payload]
    },
    setBrokerStatus(state, action: PayloadAction<BrokerRuntimeStatus>) {
      state.statusMap[action.payload.brokerId] = action.payload
    },
    setBrokerStatuses(state, action: PayloadAction<BrokerRuntimeStatus[]>) {
      for (const s of action.payload) {
        state.statusMap[s.brokerId] = s
      }
    },
    setBrokersLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    }
  }
})

export const {
  setBrokerConfigs,
  upsertBrokerConfig,
  removeBrokerConfig,
  setBrokerStatus,
  setBrokerStatuses,
  setBrokersLoading
} = brokerSlice.actions
export default brokerSlice.reducer
