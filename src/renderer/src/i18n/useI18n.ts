import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@renderer/redux/store'
import {
  setLocale as setLocaleAction,
  toggleLocale as toggleLocaleAction
} from '@renderer/redux/slice/LocaleSlice'
import { AppLocale, TranslationKey, translations } from './translations'

export function useI18n() {
  const locale = useSelector((state: RootState) => state.locale.locale)
  const dispatch = useDispatch()

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>): string => {
      const tpl = translations[locale]?.[key] ?? translations.en[key] ?? key
      if (!params) return tpl
      return Object.entries(params).reduce(
        (s, [k, v]) => s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
        tpl
      )
    },
    [locale]
  )

  const toggleLocale = useCallback(() => {
    dispatch(toggleLocaleAction())
  }, [dispatch])

  const setLocale = useCallback(
    (next: AppLocale) => {
      dispatch(setLocaleAction(next))
    },
    [dispatch]
  )

  return { locale, t, setLocale, toggleLocale }
}
