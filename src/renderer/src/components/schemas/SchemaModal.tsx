import React, { useEffect, useState } from 'react'
import { Modal, Form, Input, Radio, Button, Space, message } from 'antd'
import { FolderOpenOutlined } from '@ant-design/icons'
import AceEditor from 'react-ace'
import 'ace-builds/src-noconflict/mode-protobuf'
import 'ace-builds/src-noconflict/theme-github'
import 'ace-builds/src-noconflict/theme-tomorrow_night'
import { useSelector } from 'react-redux'
import AbsGpbSchema from '@shared/entity/AbsGpbSchema'
import { RootState } from '../../redux/store'
import { useI18n } from '../../i18n/useI18n'

interface SchemaModalProps {
  open: boolean
  initial?: AbsGpbSchema | null
  onCancel: () => void
  onSubmit: (values: AbsGpbSchema) => Promise<void>
}

const SAMPLE_PROTO = `syntax = "proto3";
package iot;

message Telemetry {
  string device_id = 1;
  double temperature = 2;
  int64 ts = 3;
}
`

export const SchemaModal: React.FC<SchemaModalProps> = ({ open, initial, onCancel, onSubmit }) => {
  const { t, locale } = useI18n()
  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const [form] = Form.useForm<AbsGpbSchema>()
  const sourceType = Form.useWatch('sourceType', form) ?? 'inline'

  const [pickedPath, setPickedPath] = useState('')
  const [editorContent, setEditorContent] = useState(SAMPLE_PROTO)

  useEffect(() => {
    if (open) {
      const init = initial ?? {
        note: '',
        name: 'telemetry.proto',
        sourceType: 'inline' as const,
        filePath: '',
        content: SAMPLE_PROTO,
        description: '',
        updatedAt: Date.now()
      }
      setPickedPath(init.filePath || '')
      setEditorContent(init.content || '')
      form.setFieldsValue({
        note: init.note,
        name: init.name,
        sourceType: init.sourceType,
        description: init.description
      })
    }
  }, [open, initial, form])

  const handlePickFile = async () => {
    try {
      const res = await window.api.callAction<{ filePath: string; content: string } | null>({
        action: 'gpb-pick-file'
      })
      if (!res?.success) {
        message.error(res?.error || (locale === 'zh' ? '读取 .proto 文件失败' : 'Failed to read .proto file'))
        return
      }
      if (!res.data) {
        return
      }
      const cleanPath = (res.data.filePath || '').trim()
      const cleanContent = (res.data.content || '').replace(/^\uFEFF/, '')
      if (!cleanPath) {
        message.error(locale === 'zh' ? '未获取到有效文件路径' : 'Invalid file path returned')
        return
      }
      const baseName = cleanPath.split(/[/\\]/).pop() || 'schema.proto'
      setPickedPath(cleanPath)
      setEditorContent(cleanContent)
      form.setFieldValue('name', baseName)
      if (!form.getFieldValue('note')) {
        form.setFieldValue('note', baseName.replace(/\.proto$/i, ''))
      }
      message.success(locale === 'zh' ? `已加载 ${baseName}` : `Loaded ${baseName}`)
    } catch (err) {
      message.error((err as Error).message || 'File dialog error')
    }
  }

  const handleOk = async () => {
    const values = await form.validateFields()
    if (values.sourceType === 'file' && !pickedPath.trim()) {
      message.error(locale === 'zh' ? '请先选择本地 .proto 文件' : 'Please select a .proto file first')
      return
    }
    if (!editorContent.trim() && values.sourceType === 'inline') {
      message.error(locale === 'zh' ? '请输入 Proto 定义内容' : 'Please enter proto definition content')
      return
    }
    await onSubmit({
      ...(initial?.id ? { id: initial.id } : {}),
      note: values.note || values.name,
      name: values.name || 'schema.proto',
      sourceType: values.sourceType,
      filePath: values.sourceType === 'file' ? pickedPath.trim() : '',
      content: editorContent.replace(/^\uFEFF/, ''),
      description: values.description || '',
      updatedAt: Date.now()
    })
  }

  return (
    <Modal
      open={open}
      title={initial?.id ? t('gpb.edit') : t('gpb.add')}
      onCancel={onCancel}
      onOk={() => void handleOk()}
      okText={t('common.save')}
      cancelText={t('common.cancel')}
      width={720}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Form.Item name="note" label={t('gpb.note')} rules={[{ required: true }]}>
            <Input placeholder="e.g. Device Telemetry" />
          </Form.Item>
          <Form.Item name="name" label="Filename" rules={[{ required: true }]}>
            <Input placeholder="telemetry.proto" className="ms-mono" />
          </Form.Item>
        </div>

        <Form.Item name="sourceType" label={t('gpb.sourceType')}>
          <Radio.Group optionType="button" buttonStyle="solid">
            <Radio value="inline">{t('gpb.sourceInline')}</Radio>
            <Radio value="file">{t('gpb.sourceFile')}</Radio>
          </Radio.Group>
        </Form.Item>

        {sourceType === 'file' && (
          <Form.Item label=".proto Path" required>
            <Space.Compact style={{ width: '100%' }}>
              <Input
                value={pickedPath}
                onChange={(e) => setPickedPath(e.target.value)}
                placeholder="D:\path\to\file.proto"
                className="ms-mono"
              />
              <Button icon={<FolderOpenOutlined />} onClick={() => void handlePickFile()}>
                {t('gpb.pickFile')}
              </Button>
            </Space.Compact>
          </Form.Item>
        )}

        <Form.Item label={t('gpb.content')}>
          <AceEditor
            mode="protobuf"
            theme={themeMode === 'dark' ? 'tomorrow_night' : 'github'}
            name="gpb-schema-modal-editor"
            width="100%"
            height="240px"
            fontSize={13}
            showPrintMargin={false}
            value={editorContent}
            onChange={(val) => setEditorContent(val)}
            setOptions={{ useWorker: false, tabSize: 2 }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 8 }}
          />
        </Form.Item>

        <Form.Item name="description" label={t('broker.desc')}>
          <Input placeholder="Optional description..." />
        </Form.Item>
      </Form>
    </Modal>
  )
}
