import React, { useEffect, useState } from 'react'
import { Modal, Form, Input, Select, Checkbox, Tag } from 'antd'
import { useSelector } from 'react-redux'
import AbsSubscription from '@shared/entity/AbsSubscription'
import { GpbSchemaInspection, MqttQoS, PayloadFormat } from '@shared/types'
import { RootState } from '../../redux/store'
import { useI18n } from '../../i18n/useI18n'

export interface SubHistoryEntry {
  topic: string
  note: string
  qos: MqttQoS
  payloadType: PayloadFormat
  gpbSchemaId?: number | null
  gpbMessageType?: string
  lastUsedAt: number
}

interface SubscriptionModalProps {
  open: boolean
  initial?: AbsSubscription | null
  showAutoConnect?: boolean
  onCancel: () => void
  onSubmit: (values: AbsSubscription, autoConnect: boolean) => Promise<void>
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  open,
  initial,
  showAutoConnect = false,
  onCancel,
  onSubmit
}) => {
  const { t, locale } = useI18n()
  const [form] = Form.useForm<AbsSubscription>()
  const schemas = useSelector((s: RootState) => s.gpb.schemas)
  const payloadType = Form.useWatch('payloadType', form) ?? 'plain_text'
  const gpbSchemaId = Form.useWatch('gpbSchemaId', form)

  const [typeOptions, setTypeOptions] = useState<string[]>([])
  const [loadingTypes, setLoadingTypes] = useState(false)
  const [autoConnect, setAutoConnect] = useState(true)

  useEffect(() => {
    if (open) {
      setAutoConnect(true)
      form.setFieldsValue(
        initial ?? {
          note: '',
          protocol: 'mqtt',
          host: '127.0.0.1',
          port: 1883,
          topic: '#',
          qos: 0,
          clientId: '',
          username: '',
          password: '',
          cleanSession: true,
          keepalive: 60,
          rejectUnauthorized: false,
          payloadType: 'plain_text',
          gpbSchemaId: schemas[0]?.id ?? null,
          gpbMessageType: ''
        }
      )
    }
  }, [open, initial, form, schemas])

  useEffect(() => {
    if (!open || payloadType !== 'gpb' || !gpbSchemaId) {
      setTypeOptions([])
      return
    }
    setLoadingTypes(true)
    void window.api
      .callAction<GpbSchemaInspection>({ action: 'gpb-inspect', schemaId: gpbSchemaId })
      .then((res) => {
        if (res.success && res.data?.valid) {
          const names = res.data.messageTypes.map((m) => m.fullName)
          setTypeOptions(names)
          const cur = form.getFieldValue('gpbMessageType')
          if (!cur && names.length > 0) {
            form.setFieldValue('gpbMessageType', names[0])
          }
        } else {
          setTypeOptions([])
        }
      })
      .finally(() => setLoadingTypes(false))
  }, [open, payloadType, gpbSchemaId, form])

  const handleOk = async () => {
    const values = await form.validateFields()
    const base = initial ?? ({} as AbsSubscription)
    await onSubmit(
      {
        ...base,
        ...values,
        ...(initial?.id ? { id: initial.id } : {}),
        gpbSchemaId: values.payloadType === 'gpb' ? values.gpbSchemaId ?? null : null,
        gpbMessageType: values.payloadType === 'gpb' ? values.gpbMessageType || '' : '',
        createdAt: initial?.createdAt ?? Date.now()
      },
      showAutoConnect && autoConnect
    )
  }

  return (
    <Modal
      open={open}
      title={initial?.id ? t('sub.editTitle') : t('sub.createTitle')}
      onCancel={onCancel}
      onOk={() => void handleOk()}
      okText={t('common.save')}
      cancelText={t('common.cancel')}
      width={540}
      destroyOnClose
    >
      {initial && (
        <div style={{ marginTop: 8, marginBottom: 12 }}>
          <Tag color="cyan" className="ms-mono" style={{ margin: 0 }}>
            {initial.protocol}://{initial.host}:{initial.port}
          </Tag>
        </div>
      )}

      <Form form={form} layout="vertical">
        <Form.Item name="note" label={t('sub.note')} rules={[{ required: true }]}>
          <Input placeholder="e.g. Sensor Telemetry Stream" />
        </Form.Item>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 140px', gap: 10 }}>
          <Form.Item name="topic" label={t('sub.topic')} rules={[{ required: true }]}>
            <Input placeholder="device/+/telemetry" className="ms-mono" />
          </Form.Item>
          <Form.Item name="qos" label={t('sub.qos')}>
            <Select<MqttQoS>
              options={[
                { value: 0, label: 'QoS 0' },
                { value: 1, label: 'QoS 1' },
                { value: 2, label: 'QoS 2' }
              ]}
            />
          </Form.Item>
          <Form.Item name="payloadType" label={t('sub.payloadType')}>
            <Select<PayloadFormat>
              options={[
                { value: 'plain_text', label: 'Plain Text' },
                { value: 'json', label: 'JSON' },
                { value: 'gpb', label: 'GPB (Protobuf)' },
                { value: 'hex', label: 'Hex' }
              ]}
            />
          </Form.Item>
        </div>

        {payloadType === 'gpb' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Form.Item name="gpbSchemaId" label={t('sub.gpbSchema')} rules={[{ required: true }]}>
              <Select
                placeholder="Select schema"
                options={schemas.map((s) => ({ value: s.id, label: s.note || s.name }))}
              />
            </Form.Item>
            <Form.Item name="gpbMessageType" label={t('sub.gpbType')} rules={[{ required: true }]}>
              <Select
                showSearch
                loading={loadingTypes}
                placeholder="Select message type"
                options={typeOptions.map((name) => ({ value: name, label: name }))}
              />
            </Form.Item>
          </div>
        )}

        {showAutoConnect && (
          <Checkbox
            checked={autoConnect}
            onChange={(e) => setAutoConnect(e.target.checked)}
            style={{ marginTop: 4 }}
          >
            {locale === 'zh' ? '保存后同时打开该连接' : 'Open connection immediately after saving'}
          </Checkbox>
        )}
      </Form>
    </Modal>
  )
}
