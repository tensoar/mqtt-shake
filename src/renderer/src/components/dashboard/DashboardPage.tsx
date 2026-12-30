import React from 'react'
import { Button, Tag, Empty, Space, Typography } from 'antd'
import {
  ThunderboltOutlined,
  CloudServerOutlined,
  CodeOutlined,
  ArrowRightOutlined,
  PlayCircleOutlined,
  LinkOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../redux/store'
import { selectSubscription } from '../../redux/slice/SubscriptionSlice'
import { useI18n } from '../../i18n/useI18n'
import { BrandLogo } from '../layout/BrandLogo'

const { Title, Text } = Typography

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { t } = useI18n()

  const subscriptions = useSelector((s: RootState) => s.subscriptions.items)
  const subStatuses = useSelector((s: RootState) => s.subscriptions.statusMap)
  const brokers = useSelector((s: RootState) => s.brokers.configs)
  const brokerStatuses = useSelector((s: RootState) => s.brokers.statusMap)
  const schemas = useSelector((s: RootState) => s.gpb.schemas)
  const totalReceived = useSelector((s: RootState) => s.messages.totalReceived)

  const connectedCount = Object.values(subStatuses).filter((s) => s.state === 'connected').length
  const runningBrokers = brokers.filter((b) => b.id && brokerStatuses[b.id]?.running)

  const stats = [
    {
      label: t('dash.subscriptions'),
      value: subscriptions.length,
      sub: `${connectedCount} ${t('dash.activeConnections')}`,
      color: 'var(--brand-primary)',
      icon: <ThunderboltOutlined />
    },
    {
      label: t('dash.brokers'),
      value: brokers.length,
      sub: `${runningBrokers.length} ${t('dash.runningBrokers')}`,
      color: '#10b981',
      icon: <CloudServerOutlined />
    },
    {
      label: t('dash.schemas'),
      value: schemas.length,
      sub: 'Protobuf v2 / v3',
      color: '#6366f1',
      icon: <CodeOutlined />
    },
    {
      label: t('broker.received'),
      value: totalReceived,
      sub: 'Session total',
      color: '#f59e0b',
      icon: <LinkOutlined />
    }
  ]

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '28px 32px' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Hero Banner */}
        <div
          className="ms-card"
          style={{
            padding: '26px 30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            background: 'var(--bg-panel)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <BrandLogo size={54} />
            <div>
              <Title level={3} style={{ margin: 0 }}>
                {t('dash.welcome')}
              </Title>
              <Text type="secondary" style={{ fontSize: 13.5 }}>
                {t('dash.subtitle')}
              </Text>
            </div>
          </div>
          <Space wrap>
            <Button type="primary" icon={<ThunderboltOutlined />} onClick={() => navigate('/workbench')}>
              {t('dash.newSub')}
            </Button>
            <Button icon={<CloudServerOutlined />} onClick={() => navigate('/brokers')}>
              {t('dash.newBroker')}
            </Button>
            <Button icon={<CodeOutlined />} onClick={() => navigate('/schemas')}>
              {t('dash.newSchema')}
            </Button>
          </Space>
        </div>

        {/* KPI Bento Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 16 }}>
          {stats.map((st) => (
            <div key={st.label} className="ms-stat-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {st.label}
                </Text>
                <span style={{ color: st.color, fontSize: 17 }}>{st.icon}</span>
              </div>
              <div className="ms-mono" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>
                {st.value}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {st.sub}
              </Text>
            </div>
          ))}
        </div>

        {/* Two-column Bento Overview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 18 }}>
          {/* Subscriptions Preview */}
          <div className="ms-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Title level={5} style={{ margin: 0 }}>
                {t('nav.workbench')}
              </Title>
              <Button type="link" size="small" onClick={() => navigate('/workbench')}>
                {t('common.actions')} <ArrowRightOutlined />
              </Button>
            </div>
            {subscriptions.length === 0 ? (
              <Empty description={t('wb.empty')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {subscriptions.slice(0, 6).map((sub) => {
                  const st = sub.id ? subStatuses[sub.id]?.state ?? 'disconnected' : 'disconnected'
                  return (
                    <div
                      key={sub.id}
                      className="ms-sub-item"
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        border: '1px solid var(--border-color)'
                      }}
                      onClick={() => {
                        if (sub.id) dispatch(selectSubscription(sub.id))
                        navigate('/workbench')
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <span className={`ms-status-dot ${st}`} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{sub.note || sub.host}</div>
                          <Text type="secondary" className="ms-mono" style={{ fontSize: 12 }} ellipsis>
                            {sub.protocol}://{sub.host}:{sub.port} · {sub.topic}
                          </Text>
                        </div>
                      </div>
                      <Space size={6}>
                        <Tag color={sub.payloadType === 'gpb' ? 'purple' : 'default'}>
                          {sub.payloadType.toUpperCase()}
                        </Tag>
                        <Tag>QoS {sub.qos}</Tag>
                      </Space>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Embedded Brokers Preview */}
          <div className="ms-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Title level={5} style={{ margin: 0 }}>
                {t('broker.title')}
              </Title>
              <Button type="link" size="small" onClick={() => navigate('/brokers')}>
                {t('common.actions')} <ArrowRightOutlined />
              </Button>
            </div>
            {brokers.length === 0 ? (
              <Empty description={t('broker.subtitle')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {brokers.slice(0, 5).map((b) => {
                  const rt = b.id ? brokerStatuses[b.id] : undefined
                  const running = Boolean(rt?.running)
                  return (
                    <div
                      key={b.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer'
                      }}
                      onClick={() => navigate('/brokers')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <PlayCircleOutlined style={{ color: running ? '#10b981' : '#94a3b8', fontSize: 18 }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.name}</div>
                          <Text type="secondary" className="ms-mono" style={{ fontSize: 12 }}>
                            {b.host}:{b.port}
                          </Text>
                        </div>
                      </div>
                      <Space size={8}>
                        <Tag color={running ? 'success' : 'default'}>
                          {running ? t('broker.running') : t('broker.stopped')}
                        </Tag>
                        {running && (
                          <Text type="secondary" className="ms-mono" style={{ fontSize: 12 }}>
                            {rt?.connectedClients ?? 0} clients
                          </Text>
                        )}
                      </Space>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
