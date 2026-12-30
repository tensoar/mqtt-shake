import React, { useState } from 'react'
import { Empty, Tabs, Tag, Space, Button, Alert, Typography, message } from 'antd'
import { CopyOutlined, ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons'
import { DateTime } from 'luxon'
import AceEditor from 'react-ace'
import 'ace-builds/src-noconflict/mode-json'
import 'ace-builds/src-noconflict/mode-text'
import 'ace-builds/src-noconflict/theme-github'
import 'ace-builds/src-noconflict/theme-tomorrow_night'
import { useSelector } from 'react-redux'
import { IMqttMessage } from '@shared/types'
import { RootState } from '../../redux/store'
import { useI18n } from '../../i18n/useI18n'

const { Text } = Typography

interface MessageInspectorProps {
  msg?: IMqttMessage | null
}

type InspectorTabKey = 'parsed' | 'raw' | 'hex' | 'base64'

function formatHexPretty(hex: string): string {
  const clean = hex.replace(/\s+/g, '').toUpperCase()
  const pairs = clean.match(/.{1,2}/g) ?? []
  const lines: string[] = []
  for (let i = 0; i < pairs.length; i += 16) {
    const offset = i.toString(16).padStart(4, '0').toUpperCase()
    lines.push(`${offset}  ${pairs.slice(i, i + 16).join(' ')}`)
  }
  return lines.join('\n')
}

export const MessageInspector: React.FC<MessageInspectorProps> = ({ msg }) => {
  const { t } = useI18n()
  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const aceTheme = themeMode === 'dark' ? 'tomorrow_night' : 'github'
  const [activeTab, setActiveTab] = useState<InspectorTabKey>('parsed')

  if (!msg) {
    return (
      <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('wb.selectMessage')} />
      </div>
    )
  }

  const copyText = (text: string) => {
    void navigator.clipboard.writeText(text)
    message.success(t('common.copied'))
  }

  const parsedContent = msg.parsedJson ?? msg.rawText ?? ''
  const isJsonLike = Boolean(msg.parsedJson) || msg.format === 'json'
  const hexPretty = formatHexPretty(msg.rawHex || '')

  const copyTarget =
    activeTab === 'hex'
      ? hexPretty
      : activeTab === 'base64'
        ? msg.rawBase64
        : activeTab === 'raw'
          ? msg.rawText
          : parsedContent

  return (
    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '12px 14px', gap: 8 }}>
      {/* Header Metadata */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Space size={5} wrap>
            <Tag
              color={msg.direction === 'out' ? 'blue' : 'green'}
              icon={msg.direction === 'out' ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              style={{ margin: 0 }}
            >
              {msg.direction === 'out' ? 'PUB' : 'SUB'}
            </Tag>
            <Tag color={msg.format === 'gpb' ? 'purple' : 'default'} style={{ margin: 0 }}>
              {msg.format.toUpperCase()}
            </Tag>
            <Tag style={{ margin: 0 }}>QoS {msg.qos}</Tag>
            {msg.retain && <Tag color="orange" style={{ margin: 0 }}>{t('wb.pubRetain')}</Tag>}
            <Text type="secondary" className="ms-mono" style={{ fontSize: 12 }}>
              {msg.sizeBytes} B
            </Text>
          </Space>
          <Button size="small" icon={<CopyOutlined />} onClick={() => copyText(copyTarget)}>
            {t('common.copy')}
          </Button>
        </div>

        <div className="ms-mono" style={{ fontWeight: 600, fontSize: 13, wordBreak: 'break-all' }}>
          {msg.topic}
        </div>
        <Text type="secondary" className="ms-mono" style={{ fontSize: 11.5 }}>
          {DateTime.fromMillis(msg.timestamp).toFormat('yyyy-LL-dd HH:mm:ss.SSS')}
        </Text>
      </div>

      {msg.decodeError && (
        <Alert type="warning" showIcon message={`${t('wb.decodeError')}: ${msg.decodeError}`} style={{ flexShrink: 0 }} />
      )}

      {/* Controlled Tab Bar (only active pane rendered -> zero overlap / zero collapse) */}
      <Tabs
        activeKey={activeTab}
        onChange={(k) => setActiveTab(k as InspectorTabKey)}
        size="small"
        style={{ flexShrink: 0 }}
        tabBarStyle={{ marginBottom: 0 }}
        items={[
          { key: 'parsed', label: t('wb.parsedTab') },
          { key: 'raw', label: t('wb.rawTab') },
          { key: 'hex', label: t('wb.hexTab') },
          { key: 'base64', label: t('wb.base64Tab') }
        ]}
      />

      {/* Active Tab Body */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          border: '1px solid var(--border-color)',
          borderRadius: 8,
          overflow: 'hidden',
          position: 'relative',
          background: activeTab === 'hex' || activeTab === 'base64' ? 'var(--bg-subtle)' : 'var(--bg-panel)'
        }}
      >
        {activeTab === 'parsed' && (
          <AceEditor
            key={`parsed-${msg.id}`}
            mode={isJsonLike ? 'json' : 'text'}
            theme={aceTheme}
            name="inspector-parsed"
            readOnly
            width="100%"
            height="100%"
            fontSize={13}
            showPrintMargin={false}
            value={parsedContent}
            setOptions={{ useWorker: false, wrap: true }}
            style={{ position: 'absolute', inset: 0 }}
          />
        )}

        {activeTab === 'raw' && (
          <AceEditor
            key={`raw-${msg.id}`}
            mode="text"
            theme={aceTheme}
            name="inspector-raw"
            readOnly
            width="100%"
            height="100%"
            fontSize={13}
            showPrintMargin={false}
            value={msg.rawText ?? ''}
            setOptions={{ useWorker: false, wrap: true }}
            style={{ position: 'absolute', inset: 0 }}
          />
        )}

        {activeTab === 'hex' && (
          <pre
            className="ms-mono"
            style={{
              margin: 0,
              padding: 12,
              width: '100%',
              height: '100%',
              fontSize: 12.5,
              lineHeight: 1.6,
              overflow: 'auto'
            }}
          >
            {hexPretty}
          </pre>
        )}

        {activeTab === 'base64' && (
          <pre
            className="ms-mono"
            style={{
              margin: 0,
              padding: 12,
              width: '100%',
              height: '100%',
              fontSize: 12.5,
              wordBreak: 'break-all',
              whiteSpace: 'pre-wrap',
              overflow: 'auto'
            }}
          >
            {msg.rawBase64}
          </pre>
        )}
      </div>
    </div>
  )
}
