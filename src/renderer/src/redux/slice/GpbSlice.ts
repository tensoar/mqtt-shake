import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import AbsGpbSchema from '@shared/entity/AbsGpbSchema'
import { GpbSchemaInspection } from '@shared/types'

interface GpbState {
  schemas: AbsGpbSchema[]
  selectedId: number | null
  inspections: Record<number, GpbSchemaInspection>
  loading: boolean
}

const initialState: GpbState = {
  schemas: [],
  selectedId: null,
  inspections: {},
  loading: false
}

const gpbSlice = createSlice({
  name: 'gpb',
  initialState,
  reducers: {
    setGpbSchemas(state, action: PayloadAction<AbsGpbSchema[]>) {
      state.schemas = action.payload
      if (state.selectedId && !action.payload.some((s) => s.id === state.selectedId)) {
        state.selectedId = action.payload[0]?.id ?? null
      } else if (!state.selectedId && action.payload.length > 0) {
        state.selectedId = action.payload[0].id ?? null
      }
    },
    upsertGpbSchema(state, action: PayloadAction<AbsGpbSchema>) {
      const idx = state.schemas.findIndex((s) => s.id === action.payload.id)
      if (idx >= 0) state.schemas[idx] = action.payload
      else state.schemas.unshift(action.payload)
      if (action.payload.id) {
        delete state.inspections[action.payload.id]
      }
    },
    removeGpbSchema(state, action: PayloadAction<number>) {
      state.schemas = state.schemas.filter((s) => s.id !== action.payload)
      delete state.inspections[action.payload]
      if (state.selectedId === action.payload) {
        state.selectedId = state.schemas[0]?.id ?? null
      }
    },
    selectGpbSchema(state, action: PayloadAction<number | null>) {
      state.selectedId = action.payload
    },
    setGpbInspection(
      state,
      action: PayloadAction<{ schemaId: number; inspection: GpbSchemaInspection }>
    ) {
      state.inspections[action.payload.schemaId] = action.payload.inspection
    },
    setGpbLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    }
  }
})

export const {
  setGpbSchemas,
  upsertGpbSchema,
  removeGpbSchema,
  selectGpbSchema,
  setGpbInspection,
  setGpbLoading
} = gpbSlice.actions
export default gpbSlice.reducer
