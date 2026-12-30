import React, { useEffect, useState } from 'react'
import { Button, Select, Space, Radio, Alert, Typography, message } from 'antd'
import { SwapRightOutlined, SwapLeftOutlined, CopyOutlined } from '@ant-design/icons'
import AceEditor from 'react-ace'
import 'ace-builds/src-noconflict/mode-json'
import 'ace-builds/src-noconflict/theme-github'
import 'ace-builds/src-noconflict/theme-tomorrow_night'
import { useSelector } from 'react-redux'
import { GpbSchemaInspection } from '@shared/types'
import { RootState } from '../../redux/store'
import { useI18n } from '../../i18n/useI18n'

const { Text } = Typography

interface GpbPlaygroundProps {
  schemaId: number
  inspection?: GpbSchemaInspection
}

export const GpbPlayground: React.FC<GpbPlaygroundProps> = ({ schemaId, inspection }) => {
  const { t } = useI18n()
  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const gpbOptions = useSelector((s: RootState) => s.settings.gpbOptions)

  const [messageType, setMessageType] = useState<string>('')
  const [encoding, setEncoding] = useState<'hex' | 'base64'>('hex')
  const [jsonText, setJsonText] = useState<string>('{\n  \n}')
  const [binaryText, setBinaryText] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const types = inspection?.messageTypes ?? []

  useEffect(() => {
    if (types.length > 0 && !types.some((item) => item.fullName === messageType)) {
      setMessageType(types[0].fullName)
    }
  }, [types, messageType])

  const handleEncode = async () => {
    if (!messageType) return
    setBusy(true)
    setError(null)
    try {
      const res = await window.api.callAction<{ hex: string; base64: string; sizeBytes: number }>({
        action: 'gpb-encode',
        schemaId,
        messageType,
        jsonText
      })
      if (res.success && res.data) {
        setBinaryText(encoding === 'hex' ? res.data.hex : res.data.base64)
        message.success(`Encoded (${res.data.sizeBytes} B)`)
      } else {
        setError(res.error || 'Encode failed')
      }
    } finally {
      setBusy(false)
    }
  }

  const handleDecode = async () => {
    if (!messageType) return
    setBusy(true)
    setError(null)
    try {
      const res = await window.api.callAction<{ parsedJson: string }>({
        action: 'gpb-decode',
        schemaId,
        messageType,
        input: binaryText,
        inputEncoding: encoding,
        options: gpbOptions
      })
      if (res.success && res.data) {
        setJsonText(res.data.parsedJson)
        message.success('Decoded')
      } else {
        setError(res.error || 'Decode failed')
      }
    } finally {
      setBusy(false)
    }
  }

  const copy = (txt: string) => {
    void navigator.clipboard.writeText(txt)
    message.success(t('common.copied'))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Space wrap style={{ justifyContent: 'space-between', width: '100%' }}>
        <Space wrap>
          <Text strong>{t('sub.gpbType')}:</Text>
          <Select
            style={{ minWidth: 220 }}
            showSearch
            value={messageType || undefined}
            onChange={setMessageType}
            options={types.map((mt) => ({ value: mt.fullName, label: mt.fullName }))}
          />
          <Radio.Group value={encoding} onChange={(e) => setEncoding(e.target.value)} optionType="button" size="small">
            <Radio value="hex">Hex</Radio>
            <Radio value="base64">Base64</Radio>
          </Radio.Group>
        </Space>
        <Space>
          <Button type="primary" size="small" icon={<SwapRightOutlined />} loading={busy} onClick={() => void handleEncode()}>
            {t('gpb.encode')}
          </Button>
          <Button size="small" icon={<SwapLeftOutlined />} loading={busy} onClick={() => void handleDecode()}>
            {t('gpb.decode')}
          </Button>
        </Space>
      </Space>

      {error && <Alert type="error" showIcon message={error} closable onClose={() => setError(null)} />}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary" style={{ fontSize: 12.5 }}>JSON Payload</Text>
            <Button size="small" type="text" icon={<CopyOutlined />} onClick={() => copy(jsonText)} />
          </div>
          <AceEditor
            mode="json"
            theme={themeMode === 'dark' ? 'tomorrow_night' : 'github'}
            name="gpb-playground-json"
            width="100%"
            height="300px"
            fontSize={13}
            showPrintMargin={false}
            value={jsonText}
            onChange={setJsonText}
            setOptions={{ useWorker: false, tabSize: 2 }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 10 }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary" style={{ fontSize: 12.5 }}>
              {encoding === 'hex' ? 'Hex String' : 'Base64 String'}
            </Text>
            <Button size="small" type="text" icon={<CopyOutlined />} onClick={() => copy(binaryText)} />
          </div>
          <textarea
            value={binaryText}
            onChange={(e) => setBinaryText(e.target.value)}
            placeholder={encoding === 'hex' ? '0a 05 68 65 6c 6c 6f ...' : 'CgVoZWxsbw=='}
            className="ms-mono"
            style={{
              width: '100%',
              height: 300,
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--border-color)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              fontSize: 13,
              resize: 'none',
              outline: 'none'
            }}
          />
        </div>
      </div>
    </div>
  )
}
