import React, { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { Tooltip, Badge } from 'antd'
import {
  DashboardOutlined,
  ThunderboltOutlined,
  CloudServerOutlined,
  CodeOutlined,
  SettingOutlined,
  SunOutlined,
  MoonOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../redux/store'
import { toggleThemeMode } from '../../redux/slice/ThemeSlice'
import { toggleLocale } from '../../redux/slice/LocaleSlice'
import { setSettingsModalOpen } from '../../redux/slice/SettingsSlice'
import { persistSetting } from '../../redux/actions'
import { useI18n } from '../../i18n/useI18n'
import { BrandLogo } from './BrandLogo'
import { SettingsModal } from '../settings/SettingsModal'

export const AppShell: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { t, locale } = useI18n()

  const [expanded, setExpanded] = useState(false)

  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const subStatuses = useSelector((s: RootState) => s.subscriptions.statusMap)
  const brokerStatuses = useSelector((s: RootState) => s.brokers.statusMap)

  const connectedCount = Object.values(subStatuses).filter((s) => s.state === 'connected').length
  const runningBrokers = Object.values(brokerStatuses).filter((b) => b.running).length

  const navItems = [
    { path: '/', icon: <DashboardOutlined />, label: t('nav.dashboard'), badge: 0 },
    { path: '/workbench', icon: <ThunderboltOutlined />, label: t('nav.workbench'), badge: connectedCount },
    { path: '/schemas', icon: <CodeOutlined />, label: t('nav.schemas'), badge: 0 },
    { path: '/brokers', icon: <CloudServerOutlined />, label: t('nav.brokers'), badge: runningBrokers }
  ]

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  const handleToggleTheme = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark'
    dispatch(toggleThemeMode())
    void persistSetting('themeMode', next)
  }

  const handleToggleLocale = () => {
    const next = locale === 'zh' ? 'en' : 'zh'
    dispatch(toggleLocale())
    void persistSetting('locale', next)
  }

  const railWidth = expanded ? 204 : 72

  const renderBtn = (
    key: string,
    icon: React.ReactNode,
    label: string,
    onClick: () => void,
    active = false,
    badge = 0
  ) => {
    const btn = (
      <button
        key={key}
        type="button"
        className={`ms-rail-btn ${active ? 'active' : ''}`}
        onClick={onClick}
        style={{
          width: expanded ? 'calc(100% - 20px)' : 46,
          justifyContent: expanded ? 'flex-start' : 'center',
          padding: expanded ? '0 14px' : 0,
          gap: 12
        }}
      >
        {badge > 0 && !expanded ? (
          <Badge count={badge} size="small" offset={[6, -4]} color="#10b981">
            <span style={{ fontSize: 19, color: 'inherit', display: 'flex' }}>{icon}</span>
          </Badge>
        ) : (
          <span style={{ fontSize: 19, color: 'inherit', display: 'flex', flexShrink: 0 }}>{icon}</span>
        )}
        {expanded && (
          <span
            style={{
              fontSize: 13.5,
              fontWeight: active ? 600 : 500,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              flex: 1,
              textAlign: 'left'
            }}
          >
            {label}
          </span>
        )}
        {expanded && badge > 0 && (
          <Badge count={badge} size="small" color="#10b981" />
        )}
      </button>
    )
    return expanded ? btn : (
      <Tooltip key={key} title={label} placement="right">
        {btn}
      </Tooltip>
    )
  }

  const langBadge = (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 24,
        height: 24,
        borderRadius: 6,
        fontSize: 11.5,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        border: '1.5px solid currentColor',
        lineHeight: 1
      }}
    >
      {locale === 'zh' ? '中' : 'EN'}
    </span>
  )

  return (
    <div className="ms-shell">
      <aside
        className="ms-rail"
        style={{
          width: railWidth,
          transition: 'width 0.18s ease',
          alignItems: expanded ? 'stretch' : 'center'
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            marginBottom: 10,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: expanded ? 'flex-start' : 'center',
            gap: 10,
            padding: expanded ? '0 16px' : 0
          }}
          onClick={() => navigate('/')}
        >
          <BrandLogo size={38} />
          {expanded && (
            <span style={{ fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>
              {t('app.name')}
            </span>
          )}
        </div>

        {/* Navigation Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', width: '100%' }}>
          {navItems.map((item) =>
            renderBtn(item.path, item.icon, item.label, () => navigate(item.path), isActive(item.path), item.badge)
          )}
        </div>

        <div className="ms-rail-spacer" />

        {/* Bottom Utility Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', width: '100%' }}>
          {renderBtn(
            'theme',
            themeMode === 'dark' ? <SunOutlined /> : <MoonOutlined />,
            t('nav.theme'),
            handleToggleTheme
          )}
          {renderBtn(
            'lang',
            langBadge,
            `${t('nav.lang')} (${locale === 'zh' ? '中文' : 'English'})`,
            handleToggleLocale
          )}
          {renderBtn(
            'settings',
            <SettingOutlined />,
            t('nav.settings'),
            () => dispatch(setSettingsModalOpen(true))
          )}
          {renderBtn(
            'collapse',
            expanded ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />,
            expanded ? (locale === 'zh' ? '收起菜单' : 'Collapse') : (locale === 'zh' ? '展开菜单' : 'Expand'),
            () => setExpanded((v) => !v)
          )}
        </div>
      </aside>

      <main className="ms-content">
        <Outlet />
      </main>

      <SettingsModal />
    </div>
  )
}
