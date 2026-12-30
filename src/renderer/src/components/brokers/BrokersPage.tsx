import React, { useState } from 'react'
import {
  Button,
  Tag,
  Space,
  Empty,
  Typography,
  Popconfirm,
  Drawer,
  Table,
  message,
  Tooltip
} from 'antd'
import {
  PlusOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
  EyeOutlined,
  CloudServerOutlined
} from '@ant-design/icons'
import { DateTime } from 'luxon'
import { useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import AbsBrokerConfig from '@shared/entity/AbsBrokerConfig'
import { BrokerRuntimeStatus } from '@shared/types'
import { RootState } from '../../redux/store'
import {
  removeBrokerConfig,
  setBrokerStatus,
  upsertBrokerConfig
} from '../../redux/slice/BrokerSlice'
import { selectSubscription, upsertSubscription } from '../../redux/slice/SubscriptionSlice'
import { brokerConfigService, subscriptionService } from '../../redux/actions'
import { useI18n } from '../../i18n/useI18n'
import { BrokerModal } from './BrokerModal'

const { Title, Text } = Typography

export const BrokersPage: React.FC = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { t } = useI18n()

  const configs = useSelector((s: RootState) => s.brokers.configs)
  const statusMap = useSelector((s: RootState) => s.brokers.statusMap)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AbsBrokerConfig | null>(null)
  const [inspectId, setInspectId] = useState<number | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const totalRunning = configs.filter((b) => b.id && statusMap[b.id]?.running).length
  const totalClients = Object.values(statusMap).reduce((sum, s) => sum + (s.running ? s.connectedClients : 0), 0)
  const totalMsgs = Object.values(statusMap).reduce((sum, s) => sum + (s.messagesReceived ?? 0), 0)

  const handleSave = async (values: AbsBrokerConfig) => {
    const saved = await brokerConfigService.save(values)
    dispatch(upsertBrokerConfig(saved))
    setModalOpen(false)
    setEditing(null)
    message.success(t('common.save'))
  }

  const handleDelete = async (id: number) => {
    await window.api.callAction({ action: 'broker-stop', brokerId: id })
    await brokerConfigService.remove(id)
    dispatch(removeBrokerConfig(id))
    if (inspectId === id) setInspectId(null)
    message.success(t('common.delete'))
  }

  const handleAction = async (brokerId: number, action: 'broker-start' | 'broker-stop' | 'broker-restart') => {
    setBusyId(brokerId)
    try {
      const res = await window.api.callAction<BrokerRuntimeStatus>({ action, brokerId })
      if (res.data) dispatch(setBrokerStatus(res.data))
      if (!res.success) {
        message.error(res.error || 'Broker operation failed')
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleQuickConnect = async (b: AbsBrokerConfig) => {
    const connectHost = b.host === '0.0.0.0' || b.host === '::' ? '127.0.0.1' : b.host
    const created = await subscriptionService.save({
      note: `${b.name} (Quick)`,
      protocol: 'mqtt',
      host: connectHost,
      port: b.port,
      topic: '#',
      qos: 0,
      clientId: '',
      username: b.authEnabled ? b.username : '',
      password: b.authEnabled ? b.password : '',
      cleanSession: true,
      keepalive: 60,
      rejectUnauthorized: false,
      payloadType: 'plain_text',
      gpbSchemaId: null,
      gpbMessageType: '',
      createdAt: Date.now()
    })
    dispatch(upsertSubscription(created))
    if (created.id) {
      dispatch(selectSubscription(created.id))
      await window.api.callAction({ action: 'mqtt-connect', subscriptionId: created.id })
    }
    navigate('/workbench')
  }

  const inspectingConfig = configs.find((c) => c.id === inspectId)
  const inspectingStatus = inspectId ? statusMap[inspectId] : undefined

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 28px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>
              {t('broker.title')}
            </Title>
            <Text type="secondary">{t('broker.subtitle')}</Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            {t('broker.create')}
          </Button>
        </div>

        {/* Compact KPI Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
          <div className="ms-stat-card" style={{ padding: '14px 18px' }}>
            <Text type="secondary" style={{ fontSize: 12.5 }}>{t('dash.runningBrokers')}</Text>
            <div className="ms-mono" style={{ fontSize: 24, fontWeight: 700, color: '#10b981' }}>
              {totalRunning} / {configs.length}
            </div>
          </div>
          <div className="ms-stat-card" style={{ padding: '14px 18px' }}>
            <Text type="secondary" style={{ fontSize: 12.5 }}>{t('broker.clients')}</Text>
            <div className="ms-mono" style={{ fontSize: 24, fontWeight: 700 }}>
              {totalClients}
            </div>
          </div>
          <div className="ms-stat-card" style={{ padding: '14px 18px' }}>
            <Text type="secondary" style={{ fontSize: 12.5 }}>{t('broker.received')}</Text>
            <div className="ms-mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--brand-primary)' }}>
              {totalMsgs}
            </div>
          </div>
        </div>

        {/* Card Grid */}
        {configs.length === 0 ? (
          <div className="ms-card" style={{ padding: 48 }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={t('broker.subtitle')}
            >
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                {t('broker.create')}
              </Button>
            </Empty>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 16 }}>
            {configs.map((b) => {
              const id = b.id!
              const rt = statusMap[id]
              const running = Boolean(rt?.running)
              const busy = busyId === id
              return (
                <div key={id} className="ms-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: running ? 'rgba(16, 185, 129, 0.14)' : 'var(--bg-subtle)',
                          color: running ? '#10b981' : 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                          flexShrink: 0
                        }}
                      >
                        <CloudServerOutlined />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 15 }} className="ms-ellipsis">
                          {b.name}
                        </div>
                        <Text type="secondary" className="ms-mono" style={{ fontSize: 12.5 }}>
                          mqtt://{b.host}:{b.port}
                        </Text>
                      </div>
                    </div>
                    <Tag color={running ? 'success' : rt?.error ? 'error' : 'default'}>
                      {running ? t('broker.running') : rt?.error ? 'ERROR' : t('broker.stopped')}
                    </Tag>
                  </div>

                  {rt?.error && (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {rt.error}
                    </Text>
                  )}

                  {b.description && (
                    <Text type="secondary" style={{ fontSize: 12.5 }}>
                      {b.description}
                    </Text>
                  )}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--bg-subtle)'
                    }}
                  >
                    <div>
                      <Text type="secondary" style={{ fontSize: 11.5 }}>{t('broker.clients')}</Text>
                      <div className="ms-mono" style={{ fontSize: 18, fontWeight: 700 }}>
                        {rt?.connectedClients ?? 0}
                      </div>
                    </div>
                    <div>
                      <Text type="secondary" style={{ fontSize: 11.5 }}>{t('broker.received')}</Text>
                      <div className="ms-mono" style={{ fontSize: 18, fontWeight: 700 }}>
                        {rt?.messagesReceived ?? 0}
                      </div>
                    </div>
                  </div>

                  <Space size={6} wrap style={{ justifyContent: 'space-between', width: '100%' }}>
                    <Space size={6}>
                      {running ? (
                        <>
                          <Button
                            size="small"
                            danger
                            icon={<PauseCircleOutlined />}
                            loading={busy}
                            onClick={() => void handleAction(id, 'broker-stop')}
                          >
                            {t('broker.stop')}
                          </Button>
                          <Tooltip title={t('broker.restart')}>
                            <Button
                              size="small"
                              icon={<ReloadOutlined />}
                              loading={busy}
                              onClick={() => void handleAction(id, 'broker-restart')}
                            />
                          </Tooltip>
                        </>
                      ) : (
                        <Button
                          size="small"
                          type="primary"
                          icon={<PlayCircleOutlined />}
                          loading={busy}
                          onClick={() => void handleAction(id, 'broker-start')}
                        >
                          {t('broker.start')}
                        </Button>
                      )}
                      <Button
                        size="small"
                        icon={<ThunderboltOutlined />}
                        disabled={!running}
                        onClick={() => void handleQuickConnect(b)}
                      >
                        {t('broker.quickSub')}
                      </Button>
                    </Space>

                    <Space size={4}>
                      <Tooltip title={t('broker.logs')}>
                        <Button size="small" type="text" icon={<EyeOutlined />} onClick={() => setInspectId(id)} />
                      </Tooltip>
                      <Tooltip title={t('common.edit')}>
                        <Button
                          size="small"
                          type="text"
                          icon={<EditOutlined />}
                          onClick={() => {
                            setEditing(b)
                            setModalOpen(true)
                          }}
                        />
                      </Tooltip>
                      <Popconfirm title={t('common.confirmDelete')} onConfirm={() => void handleDelete(id)}>
                        <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  </Space>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <BrokerModal
        open={modalOpen}
        initial={editing}
        onCancel={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSave}
      />

      <Drawer
        open={Boolean(inspectId)}
        title={inspectingConfig ? `${inspectingConfig.name} · ${inspectingConfig.host}:${inspectingConfig.port}` : ''}
        onClose={() => setInspectId(null)}
        width={560}
      >
        <Title level={5} style={{ marginTop: 0 }}>
          {t('broker.clients')} ({inspectingStatus?.clients?.length ?? 0})
        </Title>
        <Table
          size="small"
          pagination={false}
          rowKey="id"
          dataSource={inspectingStatus?.clients ?? []}
          style={{ marginBottom: 24 }}
          columns={[
            { title: 'Client ID', dataIndex: 'id', className: 'ms-mono' },
            { title: 'IP', dataIndex: 'remoteAddress', className: 'ms-mono' },
            {
              title: 'Connected',
              dataIndex: 'connectedAt',
              render: (v: number) => DateTime.fromMillis(v).toFormat('HH:mm:ss')
            }
          ]}
        />

        <Title level={5}>{t('broker.logs')}</Title>
        <div
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: 10,
            padding: 12,
            background: 'var(--bg-subtle)',
            maxHeight: 420,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 6
          }}
        >
          {(inspectingStatus?.logs ?? []).length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No logs yet" />
          ) : (
            (inspectingStatus?.logs ?? []).map((entry) => (
              <div key={entry.id} style={{ fontSize: 12, display: 'flex', gap: 8 }} className="ms-mono">
                <Text type="secondary">{DateTime.fromMillis(entry.timestamp).toFormat('HH:mm:ss.SSS')}</Text>
                <Tag
                  color={entry.level === 'error' ? 'error' : entry.level === 'warn' ? 'warning' : 'processing'}
                  style={{ margin: 0, fontSize: 11, lineHeight: '16px' }}
                >
                  {entry.event}
                </Tag>
                <span style={{ wordBreak: 'break-all' }}>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </Drawer>
    </div>
  )
}
