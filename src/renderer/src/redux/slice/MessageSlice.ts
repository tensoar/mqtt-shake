import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { DEFAULT_MAX_MESSAGES } from '@shared/constants'
import { IMqttMessage } from '@shared/types'

interface MessageState {
  bySubId: Record<number, IMqttMessage[]>
  pausedBySubId: Record<number, boolean>
  selectedMsgId: string | null
  totalReceived: number
}

const initialState: MessageState = {
  bySubId: {},
  pausedBySubId: {},
  selectedMsgId: null,
  totalReceived: 0
}

const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    appendMessage(
      state,
      action: PayloadAction<{ message: IMqttMessage; maxMessages?: number }>
    ) {
      const { message, maxMessages = DEFAULT_MAX_MESSAGES } = action.payload
      const subId = message.subscriptionId
      if (state.pausedBySubId[subId] && message.direction === 'in') {
        return
      }
      if (!state.bySubId[subId]) state.bySubId[subId] = []
      const list = state.bySubId[subId]
      list.unshift(message)
      if (list.length > maxMessages) {
        list.length = maxMessages
      }
      if (message.direction === 'in') state.totalReceived += 1
    },
    clearMessages(state, action: PayloadAction<number>) {
      state.bySubId[action.payload] = []
      state.selectedMsgId = null
    },
    togglePause(state, action: PayloadAction<number>) {
      state.pausedBySubId[action.payload] = !state.pausedBySubId[action.payload]
    },
    selectMessage(state, action: PayloadAction<string | null>) {
      state.selectedMsgId = action.payload
    }
  }
})

export const { appendMessage, clearMessages, togglePause, selectMessage } = messageSlice.actions
export default messageSlice.reducer
