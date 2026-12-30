import React, { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { ConfigProvider, theme as antdTheme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from './redux/store'
import { bootstrapApp } from './redux/actions'
import { appendMessage } from './redux/slice/MessageSlice'
import { setConnectionStatus } from './redux/slice/SubscriptionSlice'
import { setBrokerStatus } from './redux/slice/BrokerSlice'
import { resolveAdaptiveBrand } from './util/colorUtil'
import { router } from './router'

export const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const locale = useSelector((s: RootState) => s.locale.locale)
  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const primaryColor = useSelector((s: RootState) => s.theme.primaryColor)
  const maxMessages = useSelector((s: RootState) => s.settings.maxMessagesPerSub)

  const isDark = themeMode === 'dark'
  const brand = resolveAdaptiveBrand(primaryColor, isDark)

  useEffect(() => {
    void bootstrapApp(dispatch)
  }, [dispatch])

  useEffect(() => {
    const offMsg = window.api.onMqttMessage((message) => {
      dispatch(appendMessage({ message, maxMessages }))
    })
    const offStatus = window.api.onConnectionStatus((evt) => {
      dispatch(setConnectionStatus(evt))
    })
    const offBroker = window.api.onBrokerStatus((status) => {
      dispatch(setBrokerStatus(status))
    })
    return () => {
      offMsg()
      offStatus()
      offBroker()
    }
  }, [dispatch, maxMessages])

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', themeMode)
    root.style.setProperty('--brand-primary', brand.primary)
    root.style.setProperty('--brand-soft', brand.soft)
    root.style.setProperty('--brand-border', brand.border)
    root.style.setProperty('--brand-gradient', brand.gradient)
    root.style.setProperty('--scrollbar-thumb', brand.thumb)
    root.style.setProperty('--scrollbar-thumb-hover', brand.thumbHover)
  }, [themeMode, brand])

  return (
    <ConfigProvider
      locale={locale === 'zh' ? zhCN : enUS}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: brand.primary,
          borderRadius: 10
        }
      }}
    >
      <RouterProvider router={router} />
    </ConfigProvider>
  )
}

export default App
