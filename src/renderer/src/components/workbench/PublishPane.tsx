import React, { useEffect, useRef, useState } from 'react'
import { Button, Input, Select, Switch, InputNumber, Space, Tooltip, Popover, Tag } from 'antd'
import {
  SendOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  DownOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons'
import AceEditor from 'react-ace'
import 'ace-builds/src-noconflict/mode-json'
import 'ace-builds/src-noconflict/mode-text'
import 'ace-builds/src-noconflict/theme-github'
import 'ace-builds/src-noconflict/theme-tomorrow_night'
import { useSelector } from 'react-redux'
import AbsSubscription from '@shared/entity/AbsSubscription'
import { GpbSchemaInspection, MqttQoS, PayloadFormat } from '@shared/types'
import { RootState } from '../../redux/store'
import { useI18n } from '../../i18n/useI18n'

interface PublishPaneProps {
  subscription: AbsSubscription
  connected: boolean
  onCollapse: () => void
}

export const PublishPane: React.FC<PublishPaneProps> = ({
  subscription,
  connected,
  onCollapse
}) => {
  const { t, locale } = useI18n()
  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const schemas = useSelector((s: RootState) => s.gpb.schemas)

  const [topic, setTopic] = useState('')
  const [format, setFormat] = useState<PayloadFormat>('json')
  const [qos, setQos] = useState<MqttQoS>(0)
  const [retain, setRetain] = useState(false)
  const [payload, setPayload] = useState('{\n  "hello": "mqtt-shake"\n}')
  const [gpbSchemaId, setGpbSchemaId] = useState<number | null>(null)
  const [gpbMessageType, setGpbMessageType] = useState('')
  const [typeOptions, setTypeOptions] = useState<string[]>([])
  const [intervalSec, setIntervalSec] = useState(2)
  const [autoRunning, setAutoRunning] = useState(false)

  // Inline send stats (replaces toast popups)
  const [sentOk, setSentOk] = useState(0)
  const [sentFail, setSentFail] = useState(0)
  const [lastError, setLastError] = useState<string>('')

  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    setTopic(subscription.topic.replace(/[/#]+$/, 'test').replace(/\+/g, '1'))
    setFormat(subscription.payloadType)
    setQos(subscription.qos)
    setGpbSchemaId(subscription.gpbSchemaId ?? schemas[0]?.id ?? null)
    setGpbMessageType(subscription.gpbMessageType || '')
  }, [subscription.id, subscription.topic, subscription.payloadType, subscription.qos, subscription.gpbSchemaId, subscription.gpbMessageType, schemas])

  useEffect(() => {
    if (format !== 'gpb' || !gpbSchemaId) {
      setTypeOptions([])
      return
    }
    void window.api
      .callAction<GpbSchemaInspection>({ action: 'gpb-inspect', schemaId: gpbSchemaId })
      .then((res) => {
        if (res.success && res.data?.valid) {
          const names = res.data.messageTypes.map((m) => m.fullName)
          setTypeOptions(names)
          if (!gpbMessageType && names.length > 0) {
            setGpbMessageType(names[0])
          }
        }
      })
  }, [format, gpbSchemaId])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [])

  const sendOnce = async () => {
    if (!subscription.id || !connected) return
    const res = await window.api.callAction({
      action: 'mqtt-publish',
      subscriptionId: subscription.id,
      topic: topic.trim(),
      payload,
      format,
      qos,
      retain,
      gpbSchemaId: format === 'gpb' ? gpbSchemaId : null,
      gpbMessageType: format === 'gpb' ? gpbMessageType : ''
    })
    if (!res.success) {
      setSentFail((c) => c + 1)
      setLastError(res.error || 'Publish failed')
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
        setAutoRunning(false)
      }
    } else {
      setSentOk((c) => c + 1)
    }
  }

  const toggleAuto = () => {
    if (autoRunning) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
      setAutoRunning(false)
      return
    }
    setAutoRunning(true)
    void sendOnce()
    timerRef.current = window.setInterval(() => {
      void sendOnce()
    }, Math.max(1, intervalSec) * 1000)
  }

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-panel)',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          padding: '7px 12px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
          flexShrink: 0,
          background: 'var(--bg-subtle)'
        }}
      >
        <Space size={8} wrap style={{ flex: 1, minWidth: 0 }}>
          <Input
            size="small"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={t('wb.pubTopic')}
            className="ms-mono"
            style={{ width: 210 }}
            addonBefore="Topic"
          />
          <Select<PayloadFormat>
            size="small"
            value={format}
            onChange={setFormat}
            style={{ width: 104 }}
            options={[
              { value: 'plain_text', label: 'Plain Text' },
              { value: 'json', label: 'JSON' },
              { value: 'gpb', label: 'GPB' },
              { value: 'hex', label: 'Hex' }
            ]}
          />
          <Select<MqttQoS>
            size="small"
            value={qos}
            onChange={setQos}
            style={{ width: 76 }}
            options={[
              { value: 0, label: 'QoS 0' },
              { value: 1, label: 'QoS 1' },
              { value: 2, label: 'QoS 2' }
            ]}
          />
          <Tooltip title={t('wb.pubRetainTip')}>
            <Space size={4} style={{ cursor: 'help' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', borderBottom: '1px dashed var(--text-muted)' }}>
                {t('wb.pubRetain')}
              </span>
              <Switch size="small" checked={retain} onChange={setRetain} />
            </Space>
          </Tooltip>

          {format === 'gpb' && (
            <>
              <Select
                size="small"
                placeholder={t('sub.gpbSchema')}
                value={gpbSchemaId ?? undefined}
                onChange={setGpbSchemaId}
                style={{ width: 136 }}
                options={schemas.map((s) => ({ value: s.id, label: s.note || s.name }))}
              />
              <Select
                size="small"
                showSearch
                placeholder={t('sub.gpbType')}
                value={gpbMessageType || undefined}
                onChange={setGpbMessageType}
                style={{ width: 156 }}
                options={typeOptions.map((n) => ({ value: n, label: n }))}
              />
            </>
          )}
        </Space>

        <Space size={6} style={{ flexShrink: 0 }}>
          {(sentOk > 0 || sentFail > 0) && (
            <Space size={4}>
              <Tag
                icon={<CheckCircleOutlined />}
                color="success"
                className="ms-mono"
                style={{ margin: 0, fontSize: 11.5 }}
              >
                {sentOk}
              </Tag>
              {sentFail > 0 && (
                <Popover
                  trigger="click"
                  title={locale === 'zh' ? '最近一次发送失败原因' : 'Last Publish Error'}
                  content={
                    <div className="ms-mono" style={{ maxWidth: 320, fontSize: 12, color: '#ef4444', wordBreak: 'break-all' }}>
                      {lastError || 'Unknown error'}
                    </div>
                  }
                >
                  <Tag
                    icon={<CloseCircleOutlined />}
                    color="error"
                    className="ms-mono"
                    style={{ margin: 0, fontSize: 11.5, cursor: 'pointer' }}
                  >
                    {sentFail}
                  </Tag>
                </Popover>
              )}
            </Space>
          )}

          <InputNumber
            size="small"
            min={1}
            max={3600}
            value={intervalSec}
            onChange={(v) => setIntervalSec(v ?? 2)}
            addonAfter="s"
            style={{ width: 74 }}
            disabled={autoRunning}
          />
          <Button
            size="small"
            danger={autoRunning}
            disabled={!connected && !autoRunning}
            icon={autoRunning ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
            onClick={toggleAuto}
          >
            {autoRunning ? t('wb.pubStop') : t('wb.pubAuto')}
          </Button>
          <Button
            size="small"
            type="primary"
            disabled={!connected}
            icon={<SendOutlined />}
            onClick={() => void sendOnce()}
          >
            {t('wb.pubSend')}
          </Button>
          <Tooltip title={locale === 'zh' ? '收起' : 'Collapse'}>
            <Button size="small" type="text" icon={<DownOutlined />} onClick={onCollapse} />
          </Tooltip>
        </Space>
      </div>

      <div style={{ flex: 1, minHeight: 0, width: '100%', position: 'relative' }}>
        <AceEditor
          mode={format === 'json' || format === 'gpb' ? 'json' : 'text'}
          theme={themeMode === 'dark' ? 'tomorrow_night' : 'github'}
          name="publish-bottom-pane-editor"
          width="100%"
          height="100%"
          fontSize={13}
          showPrintMargin={false}
          value={payload}
          onChange={setPayload}
          setOptions={{ useWorker: false, tabSize: 2 }}
          style={{ position: 'absolute', inset: 0 }}
        />
      </div>
    </div>
  )
}
