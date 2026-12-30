import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import AbsSubscription from '@shared/entity/AbsSubscription'
import { ConnectionState, ConnectionStatusEvent } from '@shared/types'

interface SubscriptionState {
  items: AbsSubscription[]
  selectedId: number | null
  statusMap: Record<number, { state: ConnectionState; error?: string }>
  expandedConns: Record<string, boolean>
  loading: boolean
}

const initialState: SubscriptionState = {
  items: [],
  selectedId: null,
  statusMap: {},
  expandedConns: {},
  loading: false
}

const subscriptionSlice = createSlice({
  name: 'subscriptions',
  initialState,
  reducers: {
    setSubscriptions(state, action: PayloadAction<AbsSubscription[]>) {
      state.items = action.payload
      if (state.selectedId && !action.payload.some((s) => s.id === state.selectedId)) {
        state.selectedId = action.payload[0]?.id ?? null
      } else if (!state.selectedId && action.payload.length > 0) {
        state.selectedId = action.payload[0].id ?? null
      }
    },
    upsertSubscription(state, action: PayloadAction<AbsSubscription>) {
      const idx = state.items.findIndex((s) => s.id === action.payload.id)
      if (idx >= 0) state.items[idx] = action.payload
      else state.items.unshift(action.payload)
      if (action.payload.id && !state.selectedId) {
        state.selectedId = action.payload.id
      }
    },
    removeSubscription(state, action: PayloadAction<number>) {
      state.items = state.items.filter((s) => s.id !== action.payload)
      delete state.statusMap[action.payload]
      if (state.selectedId === action.payload) {
        state.selectedId = state.items[0]?.id ?? null
      }
    },
    selectSubscription(state, action: PayloadAction<number | null>) {
      state.selectedId = action.payload
    },
    setConnectionStatus(state, action: PayloadAction<ConnectionStatusEvent>) {
      state.statusMap[action.payload.subscriptionId] = {
        state: action.payload.state,
        error: action.payload.error
      }
    },
    toggleConnExpanded(state, action: PayloadAction<string>) {
      const key = action.payload
      state.expandedConns[key] = !state.expandedConns[key]
    },
    setConnExpanded(state, action: PayloadAction<{ key: string; expanded: boolean }>) {
      state.expandedConns[action.payload.key] = action.payload.expanded
    },
    setSubscriptionsLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    }
  }
})

export const {
  setSubscriptions,
  upsertSubscription,
  removeSubscription,
  selectSubscription,
  setConnectionStatus,
  toggleConnExpanded,
  setConnExpanded,
  setSubscriptionsLoading
} = subscriptionSlice.actions
export default subscriptionSlice.reducer
