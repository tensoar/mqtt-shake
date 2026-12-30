import { configureStore } from '@reduxjs/toolkit'
import localeReducer from './slice/LocaleSlice'
import themeReducer from './slice/ThemeSlice'
import settingsReducer from './slice/SettingsSlice'
import subscriptionReducer from './slice/SubscriptionSlice'
import messageReducer from './slice/MessageSlice'
import brokerReducer from './slice/BrokerSlice'
import gpbReducer from './slice/GpbSlice'

export const store = configureStore({
  reducer: {
    locale: localeReducer,
    theme: themeReducer,
    settings: settingsReducer,
    subscriptions: subscriptionReducer,
    messages: messageReducer,
    brokers: brokerReducer,
    gpb: gpbReducer
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
