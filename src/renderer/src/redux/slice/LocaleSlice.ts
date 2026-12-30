import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { AppLocale } from '../../i18n/translations'

interface LocaleState {
  locale: AppLocale
}

const initialState: LocaleState = {
  locale: 'zh'
}

const localeSlice = createSlice({
  name: 'locale',
  initialState,
  reducers: {
    setLocale(state, action: PayloadAction<AppLocale>) {
      state.locale = action.payload
    },
    toggleLocale(state) {
      state.locale = state.locale === 'zh' ? 'en' : 'zh'
    }
  }
})

export const { setLocale, toggleLocale } = localeSlice.actions
export default localeSlice.reducer
