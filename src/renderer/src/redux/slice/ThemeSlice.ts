import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type ThemeMode = 'light' | 'dark'

interface ThemeState {
  mode: ThemeMode
  primaryColor: string
}

const initialState: ThemeState = {
  mode: 'light',
  primaryColor: ''
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark'
    },
    setPrimaryColor(state, action: PayloadAction<string>) {
      state.primaryColor = action.payload
    }
  }
})

export const { setThemeMode, toggleThemeMode, setPrimaryColor } = themeSlice.actions
export default themeSlice.reducer
