import React, { useEffect } from 'react'
import { Modal, Form, Input, InputNumber, Select, Switch } from 'antd'
import { MqttProtocol } from '@shared/types'
import { useI18n } from '../../i18n/useI18n'

export interface ConnectionProfile {
  key: string
  name: string
  protocol: MqttProtocol
  host: string
  port: number
  clientId: string
  username: string
  password: string
  cleanSession: boolean
  keepalive: number
  rejectUnauthorized: boolean
}

export function buildConnectionKey(p: Pick<ConnectionProfile, 'protocol' | 'host' | 'port' | 'username'>): string {
  return `${p.protocol}://${p.host}:${p.port}|${p.username || ''}`
}

interface ConnectionModalProps {
  open: boolean
  initial?: ConnectionProfile | null
  onCancel: () => void
  onSubmit: (profile: ConnectionProfile) => Promise<void>
}

export const ConnectionModal: React.FC<ConnectionModalProps> = ({
  open,
  initial,
  onCancel,
  onSubmit
}) => {
  const { t } = useI18n()
  const [form] = Form.useForm<Omit<ConnectionProfile, 'key'>>()

  useEffect(() => {
    if (open) {
      form.setFieldsValue(
        initial ?? {
          name: 'Local MQTT',
          protocol: 'mqtt',
          host: '127.0.0.1',
          port: 1883,
          clientId: '',
          username: '',
          password: '',
          cleanSession: true,
          keepalive: 60,
          rejectUnauthorized: false
        }
      )
    }
  }, [open, initial, form])

  const handleOk = async () => {
    const v = await form.validateFields()
    await onSubmit({
      ...v,
      username: v.username || '',
      password: v.password || '',
      clientId: v.clientId || '',
      key: buildConnectionKey({
        protocol: v.protocol,
        host: v.host.trim(),
        port: v.port,
        username: v.username || ''
      })
    })
  }

  return (
    <Modal
      open={open}
      title={initial ? t('conn.edit') : t('conn.create')}
      onCancel={onCancel}
      onOk={() => void handleOk()}
      okText={t('common.save')}
      cancelText={t('common.cancel')}
      width={540}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
        <Form.Item name="name" label={t('conn.name')} rules={[{ required: true }]}>
          <Input placeholder="e.g. Dev Broker 1883" />
        </Form.Item>

        <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 110px', gap: 10 }}>
          <Form.Item name="protocol" label={t('sub.protocol')}>
            <Select<MqttProtocol>
              options={[
                { value: 'mqtt', label: 'mqtt://' },
                { value: 'mqtts', label: 'mqtts://' },
                { value: 'ws', label: 'ws://' },
                { value: 'wss', label: 'wss://' }
              ]}
            />
          </Form.Item>
          <Form.Item name="host" label={t('sub.host')} rules={[{ required: true }]}>
            <Input placeholder="127.0.0.1" className="ms-mono" />
          </Form.Item>
          <Form.Item name="port" label={t('sub.port')} rules={[{ required: true }]}>
            <InputNumber min={1} max={65535} style={{ width: '100%' }} className="ms-mono" />
          </Form.Item>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Form.Item name="username" label={t('sub.username')}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label={t('sub.password')}>
            <Input.Password />
          </Form.Item>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 10 }}>
          <Form.Item name="clientId" label={t('sub.clientId')}>
            <Input placeholder="Auto-generated if empty" className="ms-mono" />
          </Form.Item>
          <Form.Item name="keepalive" label={t('sub.keepalive')}>
            <InputNumber min={5} max={3600} style={{ width: '100%' }} />
          </Form.Item>
        </div>

        <div style={{ display: 'flex', gap: 24 }}>
          <Form.Item name="cleanSession" label={t('sub.cleanSession')} valuePropName="checked" style={{ marginBottom: 0 }}>
            <Switch />
          </Form.Item>
          <Form.Item name="rejectUnauthorized" label={t('sub.rejectUnauth')} valuePropName="checked" style={{ marginBottom: 0 }}>
            <Switch />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  )
}
