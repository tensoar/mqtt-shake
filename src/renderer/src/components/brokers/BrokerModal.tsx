import React, { useEffect } from 'react'
import { Modal, Form, Input, InputNumber, Switch } from 'antd'
import AbsBrokerConfig from '@shared/entity/AbsBrokerConfig'
import { useI18n } from '../../i18n/useI18n'

interface BrokerModalProps {
  open: boolean
  initial?: AbsBrokerConfig | null
  onCancel: () => void
  onSubmit: (values: AbsBrokerConfig) => Promise<void>
}

export const BrokerModal: React.FC<BrokerModalProps> = ({ open, initial, onCancel, onSubmit }) => {
  const { t } = useI18n()
  const [form] = Form.useForm<AbsBrokerConfig>()
  const authEnabled = Form.useWatch('authEnabled', form)

  useEffect(() => {
    if (open) {
      form.setFieldsValue(
        initial ?? {
          name: 'Local MQTT Broker',
          host: '0.0.0.0',
          port: 1883,
          authEnabled: false,
          username: '',
          password: '',
          allowAnonymous: true,
          autoStart: false,
          description: ''
        }
      )
    }
  }, [open, initial, form])

  const handleOk = async () => {
    const values = await form.validateFields()
    await onSubmit({
      ...(initial?.id ? { id: initial.id } : {}),
      ...values
    })
  }

  return (
    <Modal
      open={open}
      title={initial?.id ? t('broker.edit') : t('broker.create')}
      onCancel={onCancel}
      onOk={() => void handleOk()}
      okText={t('common.save')}
      cancelText={t('common.cancel')}
      width={520}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
        <Form.Item name="name" label={t('broker.name')} rules={[{ required: true }]}>
          <Input placeholder="e.g. Dev Broker 1883" />
        </Form.Item>

        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
          <Form.Item name="host" label={t('broker.host')} rules={[{ required: true }]}>
            <Input placeholder="0.0.0.0" className="ms-mono" />
          </Form.Item>
          <Form.Item name="port" label={t('broker.port')} rules={[{ required: true }]}>
            <InputNumber min={1} max={65535} style={{ width: '100%' }} className="ms-mono" />
          </Form.Item>
        </div>

        <div style={{ display: 'flex', gap: 24, marginBottom: 14 }}>
          <Form.Item name="authEnabled" label={t('broker.auth')} valuePropName="checked" style={{ marginBottom: 0 }}>
            <Switch />
          </Form.Item>
          <Form.Item name="allowAnonymous" label={t('broker.allowAnon')} valuePropName="checked" style={{ marginBottom: 0 }}>
            <Switch />
          </Form.Item>
          <Form.Item name="autoStart" label={t('broker.autoStart')} valuePropName="checked" style={{ marginBottom: 0 }}>
            <Switch />
          </Form.Item>
        </div>

        {authEnabled && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="username" label={t('sub.username')}>
              <Input />
            </Form.Item>
            <Form.Item name="password" label={t('sub.password')}>
              <Input.Password />
            </Form.Item>
          </div>
        )}

        <Form.Item name="description" label={t('broker.desc')}>
          <Input.TextArea rows={2} placeholder="Optional notes..." />
        </Form.Item>
      </Form>
    </Modal>
  )
}
