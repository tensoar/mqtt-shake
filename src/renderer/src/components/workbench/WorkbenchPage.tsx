import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Button,
  Input,
  Space,
  Tag,
  Empty,
  Popconfirm,
  Tooltip,
  Typography,
  Dropdown,
  message
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  PlayCircleOutlined,
  DisconnectOutlined,
  PauseOutlined,
  CaretRightOutlined,
  ClearOutlined,
  SendOutlined,
  DownloadOutlined,
  EditOutlined,
  DeleteOutlined,
  RightOutlined,
  DownOutlined,
  LinkOutlined,
  HistoryOutlined,
  CloseOutlined,
  SaveOutlined,
  StopOutlined,
  LoadingOutlined
} from '@ant-design/icons'
import { DateTime } from 'luxon'
import { useDispatch, useSelector } from 'react-redux'
import AbsSubscription from '@shared/entity/AbsSubscription'
import { RootState } from '../../redux/store'
import {
  removeSubscription,
  selectSubscription,
  setConnExpanded,
  toggleConnExpanded,
  upsertSubscription
} from '../../redux/slice/SubscriptionSlice'
import { clearMessages, selectMessage, togglePause } from '../../redux/slice/MessageSlice'
import { appSettingService, persistSetting, subscriptionService } from '../../redux/actions'
import { exportMessagesCsv, exportMessagesJson } from '../../util/exportUtil'
import { useI18n } from '../../i18n/useI18n'
import { ConnectionModal, ConnectionProfile, buildConnectionKey } from './ConnectionModal'
import { SubHistoryEntry, SubscriptionModal } from './SubscriptionModal'
import { SubscriptionHistoryModal } from './SubscriptionHistoryModal'
import { MessageInspector } from './MessageInspector'
import { PublishPane } from './PublishPane'

const { Text, Title } = Typography
const SAVED_CONNS_KEY = 'savedConnections'
const SAVED_SUB_HISTORY_KEY = 'subHistoryByConn'

interface ConnectionGroup {
  profile: ConnectionProfile
  subscriptions: AbsSubscription[]
}

interface ConnRetryState {
  phase: 'connecting' | 'retrying' | 'failed'
  attempt: number
  max: number
  error?: string
}

export const WorkbenchPage: React.FC = () => {
  const dispatch = useDispatch()
  const { t, locale } = useI18n()

  const subscriptions = useSelector((s: RootState) => s.subscriptions.items)
  const selectedId = useSelector((s: RootState) => s.subscriptions.selectedId)
  const expandedConns = useSelector((s: RootState) => s.subscriptions.expandedConns)
  const statusMap = useSelector((s: RootState) => s.subscriptions.statusMap)
  const messagesBySub = useSelector((s: RootState) => s.messages.bySubId)
  const pausedBySub = useSelector((s: RootState) => s.messages.pausedBySubId)
  const selectedMsgId = useSelector((s: RootState) => s.messages.selectedMsgId)
  const maxSubHistory = useSelector((s: RootState) => s.settings.maxSubHistory)
  const saveDir = useSelector((s: RootState) => s.settings.saveDir)
  const retryMax = useSelector((s: RootState) => s.settings.mqttRetryMax)
  const retryIntervalSec = useSelector((s: RootState) => s.settings.mqttRetryIntervalSec)

  const [savedConnections, setSavedConnections] = useState<ConnectionProfile[]>([])
  const [subHistoryByConn, setSubHistoryByConn] = useState<Record<string, SubHistoryEntry[]>>({})
  const [subSearch, setSubSearch] = useState('')
  const [msgFilter, setMsgFilter] = useState('')

  // Connection-level active flag (so newly added topics under an open connection auto-connect)
  const [activeConnKeys, setActiveConnKeys] = useState<Record<string, boolean>>({})
  const [connRetryMap, setConnRetryMap] = useState<Record<string, ConnRetryState>>({})
  const retryTimersRef = useRef<Record<string, number>>({})
  const cancelledRef = useRef<Record<string, boolean>>({})

  // Real-time file saving per subscription id
  const [savingFiles, setSavingFiles] = useState<Record<number, string>>({})
  const savedLastMsgIdRef = useRef<Record<number, string>>({})

  // Modals
  const [connModalOpen, setConnModalOpen] = useState(false)
  const [editingConn, setEditingConn] = useState<ConnectionProfile | null>(null)
  const [subModalOpen, setSubModalOpen] = useState(false)
  const [editingSub, setEditingSub] = useState<AbsSubscription | null>(null)
  const [subShowAutoConnect, setSubShowAutoConnect] = useState(false)
  const [historyGroup, setHistoryGroup] = useState<ConnectionGroup | null>(null)

  // Resizable split layout state
  const [publishVisible, setPublishVisible] = useState(true)
  const [publishHeight, setPublishHeight] = useState(230)
  const [feedRatio, setFeedRatio] = useState(44)
  const [draggingV, setDraggingV] = useState(false)
  const [draggingH, setDraggingH] = useState(false)
  const workspaceRef = useRef<HTMLDivElement>(null)
  const topSplitRef = useRef<HTMLDivElement>(null)

  // Hydrate saved connections + history from kv_store
  useEffect(() => {
    void appSettingService.getAllMap().then((map) => {
      if (map[SAVED_SUB_HISTORY_KEY]) {
        try {
          const parsedH = JSON.parse(map[SAVED_SUB_HISTORY_KEY]) as Record<string, SubHistoryEntry[]>
          if (parsedH && typeof parsedH === 'object') setSubHistoryByConn(parsedH)
        } catch {
          // ignore
        }
      }
      if (map[SAVED_CONNS_KEY]) {
        try {
          const parsed = JSON.parse(map[SAVED_CONNS_KEY]) as ConnectionProfile[]
          if (Array.isArray(parsed)) setSavedConnections(parsed)
        } catch {
          // ignore
        }
      }
    })
  }, [])

  // Cleanup retry timers on unmount
  useEffect(() => {
    return () => {
      Object.values(retryTimersRef.current).forEach((id) => window.clearTimeout(id))
    }
  }, [])

  // Real-time append new incoming messages to active save file
  useEffect(() => {
    for (const [subIdStr, filePath] of Object.entries(savingFiles)) {
      const subId = Number(subIdStr)
      const list = messagesBySub[subId]
      if (!list || list.length === 0) continue
      const newest = list[0]
      if (savedLastMsgIdRef.current[subId] === newest.id) continue
      const prevId = savedLastMsgIdRef.current[subId]
      const toWrite = []
      for (const m of list) {
        if (m.id === prevId) break
        toWrite.push(m)
      }
      savedLastMsgIdRef.current[subId] = newest.id
      for (const msg of toWrite.reverse()) {
        void window.api.callAction({
          action: 'file-save-append',
          filePath,
          timestamp: msg.timestamp,
          topic: msg.topic,
          content: msg.parsedJson ?? msg.rawText
        })
      }
    }
  }, [messagesBySub, savingFiles])

  const persistConnections = async (next: ConnectionProfile[]) => {
    setSavedConnections(next)
    await persistSetting(SAVED_CONNS_KEY, JSON.stringify(next))
  }

  const recordHistory = (saved: AbsSubscription) => {
    const connKey = buildConnectionKey({
      protocol: saved.protocol,
      host: saved.host,
      port: saved.port,
      username: saved.username || ''
    })
    const prevList = subHistoryByConn[connKey] ?? []
    const entry: SubHistoryEntry = {
      topic: saved.topic,
      note: saved.note,
      qos: saved.qos,
      payloadType: saved.payloadType,
      gpbSchemaId: saved.gpbSchemaId ?? null,
      gpbMessageType: saved.gpbMessageType || '',
      lastUsedAt: Date.now()
    }
    const nextList = [entry, ...prevList.filter((h) => h.topic !== entry.topic)].slice(0, maxSubHistory)
    const nextHistory = { ...subHistoryByConn, [connKey]: nextList }
    setSubHistoryByConn(nextHistory)
    void persistSetting(SAVED_SUB_HISTORY_KEY, JSON.stringify(nextHistory))
  }

  // Merge saved connections + active subscriptions into Connection -> Subscription tree
  const connectionGroups = useMemo<ConnectionGroup[]>(() => {
    const q = subSearch.trim().toLowerCase()
    const map = new Map<string, ConnectionGroup>()

    for (const conn of savedConnections) {
      map.set(conn.key, { profile: conn, subscriptions: [] })
    }

    for (const s of subscriptions) {
      const key = buildConnectionKey({
        protocol: s.protocol,
        host: s.host,
        port: s.port,
        username: s.username || ''
      })
      if (!map.has(key)) {
        map.set(key, {
          profile: {
            key,
            name: `${s.host}:${s.port}`,
            protocol: s.protocol,
            host: s.host,
            port: s.port,
            clientId: s.clientId || '',
            username: s.username || '',
            password: s.password || '',
            cleanSession: s.cleanSession ?? true,
            keepalive: s.keepalive ?? 60,
            rejectUnauthorized: s.rejectUnauthorized ?? false
          },
          subscriptions: []
        })
      }
      map.get(key)!.subscriptions.push(s)
    }

    const groups = Array.from(map.values())
    if (!q) return groups

    return groups
      .map((g) => {
        const matchConn =
          g.profile.name.toLowerCase().includes(q) ||
          g.profile.host.toLowerCase().includes(q)
        const matchedSubs = g.subscriptions.filter(
          (s) =>
            s.note.toLowerCase().includes(q) ||
            s.topic.toLowerCase().includes(q)
        )
        if (matchConn) return g
        if (matchedSubs.length > 0) return { ...g, subscriptions: matchedSubs }
        return null
      })
      .filter((g): g is ConnectionGroup => Boolean(g))
  }, [savedConnections, subscriptions, subSearch])

  const selectedSub = subscriptions.find((s) => s.id === selectedId) ?? null
  const selectedConnKey = selectedSub
    ? buildConnectionKey({
        protocol: selectedSub.protocol,
        host: selectedSub.host,
        port: selectedSub.port,
        username: selectedSub.username || ''
      })
    : null

  const getGroupStatus = (group: ConnectionGroup) => {
    const retry = connRetryMap[group.profile.key]
    if (retry?.phase === 'connecting' || retry?.phase === 'retrying') return 'connecting'
    const states = group.subscriptions.map((s) => (s.id ? statusMap[s.id]?.state ?? 'disconnected' : 'disconnected'))
    if (states.includes('connected')) return 'connected'
    if (states.includes('connecting')) return 'connecting'
    if (retry?.phase === 'failed' || states.includes('error')) return 'error'
    if (activeConnKeys[group.profile.key]) return 'connected'
    return 'disconnected'
  }

  const selectedGroup = selectedConnKey
    ? connectionGroups.find((g) => g.profile.key === selectedConnKey) ?? null
    : null
  const selectedRetry = selectedConnKey ? connRetryMap[selectedConnKey] : undefined
  const connStatus = selectedGroup ? getGroupStatus(selectedGroup) : 'disconnected'
  const connError = selectedRetry?.error || (selectedId ? statusMap[selectedId]?.error : undefined)
  const isPaused = selectedId ? Boolean(pausedBySub[selectedId]) : false

  const rawMessages = selectedId ? messagesBySub[selectedId] ?? [] : []
  const filteredMessages = useMemo(() => {
    const q = msgFilter.trim().toLowerCase()
    if (!q) return rawMessages
    return rawMessages.filter(
      (m) =>
        m.topic.toLowerCase().includes(q) ||
        (m.parsedJson ?? m.rawText).toLowerCase().includes(q)
    )
  }, [rawMessages, msgFilter])

  const activeMessage = useMemo(
    () => filteredMessages.find((m) => m.id === selectedMsgId) ?? filteredMessages[0] ?? null,
    [filteredMessages, selectedMsgId]
  )

  const clearRetryTimer = (connKey: string) => {
    if (retryTimersRef.current[connKey]) {
      window.clearTimeout(retryTimersRef.current[connKey])
      delete retryTimersRef.current[connKey]
    }
  }

  const cancelConnection = async (group: ConnectionGroup, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const key = group.profile.key
    cancelledRef.current[key] = true
    clearRetryTimer(key)
    setConnRetryMap((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    setActiveConnKeys((prev) => ({ ...prev, [key]: false }))
    await window.api.callAction({ action: 'mqtt-conn-disconnect', connKey: key })
  }

  const connectWithRetry = async (profile: ConnectionProfile, attempt = 0): Promise<void> => {
    const connKey = profile.key
    if (cancelledRef.current[connKey]) return

    setConnRetryMap((prev) => ({
      ...prev,
      [connKey]: {
        phase: attempt === 0 ? 'connecting' : 'retrying',
        attempt,
        max: retryMax
      }
    }))

    const res = await window.api.callAction({
      action: 'mqtt-conn-connect',
      connKey,
      protocol: profile.protocol,
      host: profile.host,
      port: profile.port,
      clientId: profile.clientId,
      username: profile.username,
      password: profile.password,
      cleanSession: profile.cleanSession,
      keepalive: profile.keepalive,
      rejectUnauthorized: profile.rejectUnauthorized
    })

    if (cancelledRef.current[connKey]) return

    if (res.success) {
      setActiveConnKeys((prev) => ({ ...prev, [connKey]: true }))
      setConnRetryMap((prev) => {
        const next = { ...prev }
        delete next[connKey]
        return next
      })
      return
    }

    const lastError = res.error || 'Connect failed'
    if (attempt < retryMax) {
      setConnRetryMap((prev) => ({
        ...prev,
        [connKey]: {
          phase: 'retrying',
          attempt: attempt + 1,
          max: retryMax,
          error: lastError
        }
      }))
      retryTimersRef.current[connKey] = window.setTimeout(() => {
        void connectWithRetry(profile, attempt + 1)
      }, retryIntervalSec * 1000)
    } else {
      setActiveConnKeys((prev) => ({ ...prev, [connKey]: false }))
      setConnRetryMap((prev) => ({
        ...prev,
        [connKey]: {
          phase: 'failed',
          attempt,
          max: retryMax,
          error: lastError
        }
      }))
    }
  }

  const handleToggleGroupConnect = async (group: ConnectionGroup, e: React.MouseEvent) => {
    e.stopPropagation()
    const key = group.profile.key
    const st = getGroupStatus(group)

    if (st === 'connected' || st === 'connecting') {
      await cancelConnection(group)
      return
    }

    cancelledRef.current[key] = false
    clearRetryTimer(key)
    await connectWithRetry(group.profile, 0)
  }

  // Connection CRUD
  const handleSaveConnection = async (profile: ConnectionProfile) => {
    if (editingConn) {
      const oldKey = editingConn.key
      const next = savedConnections.filter((c) => c.key !== oldKey && c.key !== profile.key)
      next.push(profile)
      await persistConnections(next)
    } else {
      const exists = savedConnections.some((c) => c.key === profile.key)
      const next = exists
        ? savedConnections.map((c) => (c.key === profile.key ? profile : c))
        : [profile, ...savedConnections]
      await persistConnections(next)
    }
    setConnModalOpen(false)
    setEditingConn(null)
    message.success(t('common.save'))
  }

  const handleDeleteConnection = async (group: ConnectionGroup) => {
    await cancelConnection(group)
    for (const s of group.subscriptions) {
      if (s.id) {
        await subscriptionService.remove(s.id)
        dispatch(removeSubscription(s.id))
      }
    }
    await persistConnections(savedConnections.filter((c) => c.key !== group.profile.key))
    message.success(t('common.delete'))
  }

  // Subscription CRUD (always under a Connection)
  const handleAddSubUnderConn = (profile: ConnectionProfile, e: React.MouseEvent, groupState?: string) => {
    e.stopPropagation()
    dispatch(setConnExpanded({ key: profile.key, expanded: true }))
    const isAlreadyConnected = groupState === 'connected' || Boolean(activeConnKeys[profile.key])
    setSubShowAutoConnect(!isAlreadyConnected)
    setEditingSub({
      note: '',
      protocol: profile.protocol,
      host: profile.host,
      port: profile.port,
      topic: '',
      qos: 0,
      clientId: profile.clientId,
      username: profile.username,
      password: profile.password,
      cleanSession: profile.cleanSession,
      keepalive: profile.keepalive,
      rejectUnauthorized: profile.rejectUnauthorized,
      payloadType: 'plain_text',
      gpbSchemaId: null,
      gpbMessageType: ''
    })
    setSubModalOpen(true)
  }

  const handleSaveSub = async (values: AbsSubscription, autoConnect = false) => {
    const saved = await subscriptionService.save(values)
    dispatch(upsertSubscription(saved))
    recordHistory(saved)

    const connKey = buildConnectionKey({
      protocol: saved.protocol,
      host: saved.host,
      port: saved.port,
      username: saved.username || ''
    })
    const parentGroup = connectionGroups.find((g) => g.profile.key === connKey)
    const parentConnected =
      Boolean(activeConnKeys[connKey]) || (parentGroup ? getGroupStatus(parentGroup) === 'connected' : false)

    if (saved.id) {
      dispatch(selectSubscription(saved.id))
      if (parentConnected) {
        const res = await window.api.callAction({ action: 'mqtt-sub-add', connKey, subscriptionId: saved.id })
        if (!res.success) message.error(res.error || 'Subscribe failed')
      } else if (autoConnect) {
        const profile = parentGroup?.profile ?? {
          key: connKey,
          name: `${saved.host}:${saved.port}`,
          protocol: saved.protocol,
          host: saved.host,
          port: saved.port,
          clientId: saved.clientId || '',
          username: saved.username || '',
          password: saved.password || '',
          cleanSession: saved.cleanSession ?? true,
          keepalive: saved.keepalive ?? 60,
          rejectUnauthorized: saved.rejectUnauthorized ?? false
        }
        cancelledRef.current[connKey] = false
        await window.api.callAction({ action: 'mqtt-sub-add', connKey, subscriptionId: saved.id })
        await connectWithRetry(profile, 0)
      } else {
        await window.api.callAction({ action: 'mqtt-sub-add', connKey, subscriptionId: saved.id })
      }
    }
    setSubModalOpen(false)
    setEditingSub(null)
    setSubShowAutoConnect(false)
    message.success(t('common.save'))
  }

  const handleBatchAddFromHistory = async (entries: SubHistoryEntry[]) => {
    if (!historyGroup) return
    const p = historyGroup.profile
    const isConnected = getGroupStatus(historyGroup) === 'connected' || Boolean(activeConnKeys[p.key])
    for (const entry of entries) {
      const saved = await subscriptionService.save({
        note: entry.note || entry.topic,
        protocol: p.protocol,
        host: p.host,
        port: p.port,
        topic: entry.topic,
        qos: entry.qos,
        clientId: p.clientId,
        username: p.username,
        password: p.password,
        cleanSession: p.cleanSession,
        keepalive: p.keepalive,
        rejectUnauthorized: p.rejectUnauthorized,
        payloadType: entry.payloadType,
        gpbSchemaId: entry.gpbSchemaId ?? null,
        gpbMessageType: entry.gpbMessageType || '',
        createdAt: Date.now()
      })
      dispatch(upsertSubscription(saved))
      recordHistory(saved)
      if (saved.id) {
        dispatch(selectSubscription(saved.id))
        await window.api.callAction({ action: 'mqtt-sub-add', connKey: p.key, subscriptionId: saved.id })
      }
    }
    setHistoryGroup(null)
    message.success(t('common.save'))
  }

  const handleRemoveSub = async (id: number, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const target = subscriptions.find((s) => s.id === id)
    if (target) {
      const connKey = buildConnectionKey({
        protocol: target.protocol,
        host: target.host,
        port: target.port,
        username: target.username || ''
      })
      await window.api.callAction({ action: 'mqtt-sub-remove', connKey, subscriptionId: id })
    }
    setSavingFiles((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    dispatch(removeSubscription(id))
    message.success(locale === 'zh' ? '已取消订阅并移除' : 'Unsubscribed')
  }

  // Real-time Save-to-File toggle
  const handleToggleSaveFile = async () => {
    if (!selectedSub?.id) return
    const subId = selectedSub.id
    if (savingFiles[subId]) {
      const pathDone = savingFiles[subId]
      setSavingFiles((prev) => {
        const next = { ...prev }
        delete next[subId]
        return next
      })
      message.info(
        locale === 'zh'
          ? `已停止写入：${pathDone.split(/[/\\]/).pop()}`
          : `Stopped saving: ${pathDone.split(/[/\\]/).pop()}`
      )
      return
    }
    const res = await window.api.callAction<{ filePath: string }>({
      action: 'file-save-start',
      topic: selectedSub.topic || selectedSub.note || 'mqtt',
      saveDir
    })
    if (res.success && res.data?.filePath) {
      const latestId = (messagesBySub[subId] ?? [])[0]?.id ?? ''
      savedLastMsgIdRef.current[subId] = latestId
      setSavingFiles((prev) => ({ ...prev, [subId]: res.data!.filePath }))
      message.success(
        locale === 'zh'
          ? `开始实时保存到：${res.data.filePath.split(/[/\\]/).pop()}`
          : `Saving to: ${res.data.filePath.split(/[/\\]/).pop()}`
      )
    } else {
      message.error(res.error || 'Failed to create save file')
    }
  }

  // Resizable dividers
  const startDragH = (e: React.PointerEvent) => {
    e.preventDefault()
    setDraggingH(true)
    const onMove = (ev: PointerEvent) => {
      const rect = topSplitRef.current?.getBoundingClientRect()
      if (!rect || rect.width <= 0) return
      const pct = ((ev.clientX - rect.left) / rect.width) * 100
      setFeedRatio(Math.max(20, Math.min(78, pct)))
    }
    const onUp = () => {
      setDraggingH(false)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const startDragV = (e: React.PointerEvent) => {
    e.preventDefault()
    setDraggingV(true)
    const onMove = (ev: PointerEvent) => {
      const rect = workspaceRef.current?.getBoundingClientRect()
      if (!rect || rect.height <= 0) return
      const h = rect.bottom - ev.clientY
      setPublishHeight(Math.max(120, Math.min(rect.height * 0.65, h)))
    }
    const onUp = () => {
      setDraggingV(false)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const renderStatusText = () => {
    if (selectedRetry?.phase === 'retrying') {
      return locale === 'zh'
        ? `重试中 (${selectedRetry.attempt}/${selectedRetry.max})...`
        : `Retrying (${selectedRetry.attempt}/${selectedRetry.max})...`
    }
    if (selectedRetry?.phase === 'connecting' || connStatus === 'connecting') {
      return locale === 'zh' ? '连接中...' : 'Connecting...'
    }
    if (connStatus === 'connected') return locale === 'zh' ? '已连接' : 'Connected'
    if (connStatus === 'error') return locale === 'zh' ? '连接失败' : 'Error'
    return locale === 'zh' ? '未连接' : 'Disconnected'
  }

  const isSavingActive = Boolean(selectedSub?.id && savingFiles[selectedSub.id])

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Left: Connection -> Subscription Tree */}
      <div
        style={{
          width: 332,
          height: '100%',
          flexShrink: 0,
          borderRight: '1px solid var(--border-color)',
          background: 'var(--bg-panel)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div
          style={{
            padding: '14px 14px 10px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Title level={5} style={{ margin: 0 }}>
              {t('wb.title')}
            </Title>
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingConn(null)
                setConnModalOpen(true)
              }}
            >
              {t('conn.create')}
            </Button>
          </div>
          <Input
            size="small"
            allowClear
            prefix={<SearchOutlined />}
            placeholder={t('common.search')}
            value={subSearch}
            onChange={(e) => setSubSearch(e.target.value)}
          />
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
          {connectionGroups.length === 0 ? (
            <div style={{ padding: '44px 12px' }}>
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('conn.empty')}>
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    setEditingConn(null)
                    setConnModalOpen(true)
                  }}
                >
                  {t('conn.create')}
                </Button>
              </Empty>
            </div>
          ) : (
            connectionGroups.map((group) => {
              const p = group.profile
              const expanded = Boolean(expandedConns[p.key])
              const groupState = getGroupStatus(group)
              const retry = connRetryMap[p.key]
              return (
                <div key={p.key} style={{ marginBottom: 6 }}>
                  <div
                    className="ms-conn-header"
                    onClick={() => dispatch(toggleConnExpanded(p.key))}
                  >
                    {/* Row 1: Full-width Connection name with hover Tooltip */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, width: '100%' }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', flexShrink: 0 }}>
                        {expanded ? <DownOutlined /> : <RightOutlined />}
                      </span>
                      <span className={`ms-status-dot ${groupState}`} />
                      <LinkOutlined style={{ fontSize: 12.5, color: 'var(--text-secondary)', flexShrink: 0 }} />
                      <Tooltip title={`${p.name} (${p.protocol}://${p.host}:${p.port})`} mouseEnterDelay={0.35}>
                        <span
                          className="ms-ellipsis"
                          style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.3, flex: 1, minWidth: 0 }}
                        >
                          {p.name}
                        </span>
                      </Tooltip>
                    </div>

                    {/* Row 2: host:port + larger action buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, paddingLeft: 20 }}>
                      <Tooltip title={`${p.protocol}://${p.host}:${p.port}`} mouseEnterDelay={0.35}>
                        <span className="ms-mono ms-ellipsis" style={{ fontSize: 11, color: 'var(--text-muted)', flex: 1, minWidth: 0 }}>
                          {retry?.phase === 'retrying'
                            ? `${locale === 'zh' ? '重试' : 'Retry'} ${retry.attempt}/${retry.max}`
                            : `${p.host}:${p.port}`}
                        </span>
                      </Tooltip>

                      <Space size={2} style={{ flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                        <Tooltip
                          title={
                            groupState === 'connecting'
                              ? (locale === 'zh' ? '取消连接' : 'Cancel')
                              : groupState === 'connected'
                                ? t('wb.disconnect')
                                : t('wb.connect')
                          }
                        >
                          <Button
                            size="small"
                            type="text"
                            danger={groupState === 'connected' || groupState === 'connecting'}
                            icon={
                              groupState === 'connecting' ? (
                                <LoadingOutlined style={{ fontSize: 13.5 }} />
                              ) : groupState === 'connected' ? (
                                <DisconnectOutlined style={{ fontSize: 13.5 }} />
                              ) : (
                                <PlayCircleOutlined style={{ fontSize: 13.5, color: '#10b981' }} />
                              )
                            }
                            style={{ width: 26, height: 26, padding: 0 }}
                            onClick={(e) => void handleToggleGroupConnect(group, e)}
                          />
                        </Tooltip>
                        <Tooltip title={t('sub.history')}>
                          <Button
                            size="small"
                            type="text"
                            icon={<HistoryOutlined style={{ fontSize: 13.5 }} />}
                            style={{ width: 26, height: 26, padding: 0 }}
                            onClick={() => setHistoryGroup(group)}
                          />
                        </Tooltip>
                        <Tooltip title={t('conn.addSub')}>
                          <Button
                            size="small"
                            type="text"
                            icon={<PlusOutlined style={{ fontSize: 13.5 }} />}
                            style={{ width: 26, height: 26, padding: 0 }}
                            onClick={(e) => handleAddSubUnderConn(p, e, groupState)}
                          />
                        </Tooltip>
                        <Tooltip title={t('conn.edit')}>
                          <Button
                            size="small"
                            type="text"
                            icon={<EditOutlined style={{ fontSize: 13.5 }} />}
                            style={{ width: 26, height: 26, padding: 0 }}
                            onClick={() => {
                              setEditingConn(p)
                              setConnModalOpen(true)
                            }}
                          />
                        </Tooltip>
                        <Popconfirm
                          title={t('common.confirmDelete')}
                          onConfirm={() => void handleDeleteConnection(group)}
                        >
                          <Button
                            size="small"
                            type="text"
                            danger
                            icon={<DeleteOutlined style={{ fontSize: 13.5 }} />}
                            style={{ width: 26, height: 26, padding: 0 }}
                          />
                        </Popconfirm>
                      </Space>
                    </div>
                  </div>

                  {expanded && (
                    <div className="ms-conn-children">
                      {group.subscriptions.length === 0 ? (
                        <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                          <Button
                            size="small"
                            type="dashed"
                            style={{ fontSize: 11, flex: 1 }}
                            icon={<PlusOutlined />}
                            onClick={(e) => handleAddSubUnderConn(p, e, groupState)}
                          >
                            {t('conn.addSub')}
                          </Button>
                          <Tooltip title={t('sub.history')}>
                            <Button
                              size="small"
                              type="dashed"
                              icon={<HistoryOutlined />}
                              onClick={() => setHistoryGroup(group)}
                            />
                          </Tooltip>
                        </div>
                      ) : (
                        group.subscriptions.map((s) => {
                          const st = s.id ? statusMap[s.id]?.state ?? 'disconnected' : 'disconnected'
                          const count = s.id ? messagesBySub[s.id]?.length ?? 0 : 0
                          const saving = Boolean(s.id && savingFiles[s.id])
                          return (
                            <div
                              key={s.id}
                              className={`ms-sub-item ${selectedId === s.id ? 'active' : ''}`}
                              onClick={() => s.id && dispatch(selectSubscription(s.id))}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
                                  <span className={`ms-status-dot ${st}`} style={{ width: 6, height: 6 }} />
                                  <Tooltip title={s.note || s.topic} mouseEnterDelay={0.35}>
                                    <span className="ms-ellipsis" style={{ fontWeight: 600, fontSize: 12.5, minWidth: 0 }}>
                                      {s.note || s.topic}
                                    </span>
                                  </Tooltip>
                                  {saving && (
                                    <Tag color="green" style={{ margin: 0, fontSize: 9.5, lineHeight: '14px', padding: '0 3px' }}>
                                      REC
                                    </Tag>
                                  )}
                                </div>
                                <Space size={2} onClick={(e) => e.stopPropagation()}>
                                  {count > 0 && (
                                    <Text type="secondary" className="ms-mono" style={{ fontSize: 10.5 }}>
                                      {count}
                                    </Text>
                                  )}
                                  <Tooltip title={locale === 'zh' ? '取消订阅' : 'Unsubscribe'}>
                                    <Button
                                      size="small"
                                      type="text"
                                      danger
                                      icon={<CloseOutlined style={{ fontSize: 12.5 }} />}
                                      style={{ width: 24, height: 24, padding: 0 }}
                                      onClick={(e) => s.id && void handleRemoveSub(s.id, e)}
                                    />
                                  </Tooltip>
                                </Space>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                                <Tooltip title={s.topic} mouseEnterDelay={0.35}>
                                  <Text type="secondary" className="ms-mono ms-ellipsis" style={{ fontSize: 11, minWidth: 0 }}>
                                    {s.topic}
                                  </Text>
                                </Tooltip>
                                <Tag
                                  color={s.payloadType === 'gpb' ? 'purple' : 'default'}
                                  style={{ margin: 0, fontSize: 9.5, lineHeight: '14px', padding: '0 4px', flexShrink: 0 }}
                                >
                                  {s.payloadType === 'plain_text' ? 'TXT' : s.payloadType.toUpperCase()}
                                </Tag>
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Right Workspace with Resizable Split Panes */}
      {!selectedSub ? (
        <div style={{ flex: 1, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Empty description={t('conn.empty')}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingConn(null)
                setConnModalOpen(true)
              }}
            >
              {t('conn.create')}
            </Button>
          </Empty>
        </div>
      ) : (
        <div
          ref={workspaceRef}
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Toolbar */}
          <div
            style={{
              padding: '8px 14px',
              borderBottom: '1px solid var(--border-color)',
              background: 'var(--bg-panel)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              flexShrink: 0
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span className={`ms-status-dot ${connStatus}`} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {selectedSub.note || selectedSub.topic}
                </div>
                <Text type={connError ? 'danger' : 'secondary'} className="ms-mono" style={{ fontSize: 11.5 }}>
                  {connError || `${selectedSub.protocol}://${selectedSub.host}:${selectedSub.port}  →  ${selectedSub.topic}`}
                </Text>
              </div>
            </div>

            <Space size={6} wrap>
              <Tag
                color={
                  connStatus === 'connected'
                    ? 'success'
                    : connStatus === 'connecting'
                      ? 'processing'
                      : connStatus === 'error'
                        ? 'error'
                        : 'default'
                }
                icon={connStatus === 'connecting' ? <LoadingOutlined /> : undefined}
                style={{ margin: 0 }}
              >
                {renderStatusText()}
              </Tag>

              {connStatus === 'connecting' && selectedGroup && (
                <Button
                  size="small"
                  danger
                  icon={<StopOutlined />}
                  onClick={() => void cancelConnection(selectedGroup)}
                >
                  {locale === 'zh' ? '取消连接' : 'Cancel'}
                </Button>
              )}

              <Tooltip
                title={
                  isSavingActive && selectedSub.id
                    ? `${locale === 'zh' ? '正在写入: ' : 'Writing: '}${savingFiles[selectedSub.id]}`
                    : locale === 'zh'
                      ? '开启后将实时把新消息持续写入新文件'
                      : 'Stream incoming messages to a new .text file'
                }
              >
                <Button
                  size="small"
                  type={isSavingActive ? 'primary' : 'default'}
                  danger={isSavingActive}
                  icon={isSavingActive ? <StopOutlined /> : <SaveOutlined />}
                  onClick={() => void handleToggleSaveFile()}
                >
                  {isSavingActive
                    ? (locale === 'zh' ? '停止保存' : 'Stop Save')
                    : (locale === 'zh' ? '持续保存' : 'Save Live')}
                </Button>
              </Tooltip>

              <Button
                size="small"
                type={publishVisible ? 'primary' : 'default'}
                ghost={publishVisible}
                icon={<SendOutlined />}
                onClick={() => setPublishVisible((v) => !v)}
              >
                {t('wb.publish')}
              </Button>
              <Button
                size="small"
                icon={isPaused ? <CaretRightOutlined /> : <PauseOutlined />}
                onClick={() => selectedSub.id && dispatch(togglePause(selectedSub.id))}
              >
                {isPaused ? t('wb.resume') : t('wb.pause')}
              </Button>
              <Tooltip title={t('wb.clear')}>
                <Button
                  size="small"
                  icon={<ClearOutlined />}
                  onClick={() => selectedSub.id && dispatch(clearMessages(selectedSub.id))}
                />
              </Tooltip>
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'json',
                      label: t('wb.exportJson'),
                      onClick: () => exportMessagesJson(filteredMessages, selectedSub.note || 'mqtt')
                    },
                    {
                      key: 'csv',
                      label: t('wb.exportCsv'),
                      onClick: () => exportMessagesCsv(filteredMessages, selectedSub.note || 'mqtt')
                    }
                  ]
                }}
              >
                <Button size="small" icon={<DownloadOutlined />} disabled={filteredMessages.length === 0} />
              </Dropdown>
              <Tooltip title={t('common.edit')}>
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => {
                    setEditingSub(selectedSub)
                    setSubShowAutoConnect(false)
                    setSubModalOpen(true)
                  }}
                />
              </Tooltip>
              <Tooltip title={locale === 'zh' ? '取消订阅' : 'Unsubscribe'}>
                <Button
                  size="small"
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => selectedSub.id && void handleRemoveSub(selectedSub.id)}
                />
              </Tooltip>
            </Space>
          </div>

          {/* Top Resizable Split: Message Feed <-> Message Inspector */}
          <div ref={topSplitRef} style={{ flex: 1, minHeight: 120, display: 'flex', overflow: 'hidden' }}>
            <div
              style={{
                width: `${feedRatio}%`,
                minWidth: 180,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--bg-panel)',
                overflow: 'hidden'
              }}
            >
              <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
                <Input
                  size="small"
                  allowClear
                  prefix={<SearchOutlined />}
                  placeholder={t('wb.filterPlaceholder')}
                  value={msgFilter}
                  onChange={(e) => setMsgFilter(e.target.value)}
                />
              </div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                {filteredMessages.length === 0 ? (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('wb.noMessages')} />
                  </div>
                ) : (
                  filteredMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`ms-msg-row ${activeMessage?.id === m.id ? 'active' : ''}`}
                      onClick={() => dispatch(selectMessage(m.id))}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <Space size={5} style={{ minWidth: 0 }}>
                          <Tag
                            color={m.direction === 'out' ? 'blue' : 'green'}
                            style={{ margin: 0, fontSize: 10, lineHeight: '15px', padding: '0 4px' }}
                          >
                            {m.direction === 'out' ? 'PUB' : 'SUB'}
                          </Tag>
                          <Text strong className="ms-mono ms-ellipsis" style={{ fontSize: 12 }}>
                            {m.topic}
                          </Text>
                        </Space>
                        <Text type="secondary" className="ms-mono" style={{ fontSize: 10.5, flexShrink: 0 }}>
                          {DateTime.fromMillis(m.timestamp).toFormat('HH:mm:ss.SSS')}
                        </Text>
                      </div>
                      <Text
                        type={m.decodeError ? 'danger' : 'secondary'}
                        className="ms-mono"
                        style={{ fontSize: 11.5, display: 'block' }}
                        ellipsis
                      >
                        {m.decodeError
                          ? `[${t('wb.decodeError')}] ${m.decodeError}`
                          : (m.parsedJson ?? m.rawText).replace(/\s+/g, ' ')}
                      </Text>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={`ms-split-handle-h ${draggingH ? 'dragging' : ''}`} onPointerDown={startDragH} />

            <div style={{ flex: 1, minWidth: 200, height: '100%', overflow: 'hidden', background: 'var(--bg-app)' }}>
              <MessageInspector msg={activeMessage} />
            </div>
          </div>

          {publishVisible && (
            <>
              <div className={`ms-split-handle-v ${draggingV ? 'dragging' : ''}`} onPointerDown={startDragV} />
              <div style={{ height: publishHeight, flexShrink: 0, width: '100%', overflow: 'hidden' }}>
                <PublishPane
                  subscription={selectedSub}
                  connected={connStatus === 'connected'}
                  onCollapse={() => setPublishVisible(false)}
                />
              </div>
            </>
          )}
        </div>
      )}

      <ConnectionModal
        open={connModalOpen}
        initial={editingConn}
        onCancel={() => {
          setConnModalOpen(false)
          setEditingConn(null)
        }}
        onSubmit={handleSaveConnection}
      />

      <SubscriptionHistoryModal
        open={Boolean(historyGroup)}
        connectionLabel={
          historyGroup ? `${historyGroup.profile.name} (${historyGroup.profile.host}:${historyGroup.profile.port})` : ''
        }
        history={historyGroup ? subHistoryByConn[historyGroup.profile.key] ?? [] : []}
        onCancel={() => setHistoryGroup(null)}
        onAddSelected={handleBatchAddFromHistory}
      />

      <SubscriptionModal
        open={subModalOpen}
        initial={editingSub}
        showAutoConnect={subShowAutoConnect}
        onCancel={() => {
          setSubModalOpen(false)
          setEditingSub(null)
          setSubShowAutoConnect(false)
        }}
        onSubmit={handleSaveSub}
      />
    </div>
  )
}
