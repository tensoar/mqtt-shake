import React from 'react'
import { Modal, Form, Input, InputNumber, Select, Switch, Divider, Button, Space, ColorPicker, message } from 'antd'
import { FolderOpenOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../redux/store'
import {
  setGpbOptions,
  setMaxMessagesPerSub,
  setMaxSubHistory,
  setMqttRetryIntervalSec,
  setMqttRetryMax,
  setSaveDir,
  setSettingsModalOpen
} from '../../redux/slice/SettingsSlice'
import { setPrimaryColor } from '../../redux/slice/ThemeSlice'
import { persistSetting } from '../../redux/actions'
import { useI18n } from '../../i18n/useI18n'
import {
  DEFAULT_DARK_PRIMARY,
  DEFAULT_LIGHT_PRIMARY,
  DEFAULT_RETRY_INTERVAL_SEC,
  DEFAULT_RETRY_MAX
} from '@shared/constants'
import { GpbBytesMode, GpbEnumMode, GpbLongMode } from '@shared/types'

export const SettingsModal: React.FC = () => {
  const dispatch = useDispatch()
  const { t, locale } = useI18n()
  const open = useSelector((s: RootState) => s.settings.settingsModalOpen)
  const maxMessages = useSelector((s: RootState) => s.settings.maxMessagesPerSub)
  const maxSubHistory = useSelector((s: RootState) => s.settings.maxSubHistory)
  const saveDir = useSelector((s: RootState) => s.settings.saveDir)
  const retryMax = useSelector((s: RootState) => s.settings.mqttRetryMax)
  const retryInterval = useSelector((s: RootState) => s.settings.mqttRetryIntervalSec)
  const gpbOptions = useSelector((s: RootState) => s.settings.gpbOptions)
  const themeMode = useSelector((s: RootState) => s.theme.mode)
  const primaryColor = useSelector((s: RootState) => s.theme.primaryColor)

  const handleClose = () => dispatch(setSettingsModalOpen(false))

  const handleMaxMessagesChange = (val: number | null) => {
    const num = val ?? 10000
    dispatch(setMaxMessagesPerSub(num))
    void persistSetting('maxMessagesPerSub', String(num))
  }

  const handleMaxSubHistoryChange = (val: number | null) => {
    const num = val ?? 100
    dispatch(setMaxSubHistory(num))
    void persistSetting('maxSubHistory', String(num))
  }

  const handlePickSaveDir = async () => {
    const res = await window.api.callAction<string | null>({ action: 'pick-save-dir' })
    if (res.success && res.data) {
      dispatch(setSaveDir(res.data))
      void persistSetting('saveDir', res.data)
    }
  }

  const handleSaveDirInput = (val: string) => {
    dispatch(setSaveDir(val))
    void persistSetting('saveDir', val)
  }

  const handleRetryMaxChange = (val: number | null) => {
    const num = val ?? DEFAULT_RETRY_MAX
    dispatch(setMqttRetryMax(num))
    void persistSetting('mqttRetryMax', String(num))
  }

  const handleRetryIntervalChange = (val: number | null) => {
    const num = val ?? DEFAULT_RETRY_INTERVAL_SEC
    dispatch(setMqttRetryIntervalSec(num))
    void persistSetting('mqttRetryIntervalSec', String(num))
  }

  const handleColorChange = (hex: string) => {
    dispatch(setPrimaryColor(hex))
    void persistSetting('primaryColor', hex)
  }

  const handleResetColor = () => {
    dispatch(setPrimaryColor(''))
    void persistSetting('primaryColor', '')
    message.success(t('common.save'))
  }

  const updateGpb = (patch: Partial<typeof gpbOptions>) => {
    const next = { ...gpbOptions, ...patch }
    dispatch(setGpbOptions(patch))
    void persistSetting('gpbOptions', JSON.stringify(next))
  }

  return (
    <Modal
      open={open}
      title={t('settings.title')}
      onCancel={handleClose}
      footer={
        <Button type="primary" onClick={handleClose}>
          {t('common.save')}
        </Button>
      }
      width={560}
    >
      <Form layout="vertical" style={{ marginTop: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Form.Item label={t('settings.maxMessages')}>
            <InputNumber
              min={50}
              max={20000}
              step={100}
              value={maxMessages}
              onChange={handleMaxMessagesChange}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item label={t('settings.maxSubHistory')}>
            <InputNumber
              min={10}
              max={5000}
              step={10}
              value={maxSubHistory}
              onChange={handleMaxSubHistoryChange}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </div>

        <Form.Item label={locale === 'zh' ? '消息实时保存目录' : 'Message Save Folder'}>
          <Space.Compact style={{ width: '100%' }}>
            <Input
              value={saveDir}
              onChange={(e) => handleSaveDirInput(e.target.value)}
              className="ms-mono"
              placeholder="~/Documents/kafka-shake-message"
            />
            <Button icon={<FolderOpenOutlined />} onClick={() => void handlePickSaveDir()}>
              {locale === 'zh' ? '选择目录' : 'Browse'}
            </Button>
          </Space.Compact>
        </Form.Item>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Form.Item label={locale === 'zh' ? '连接失败重试次数' : 'Connection Retry Count'}>
            <InputNumber
              min={0}
              max={20}
              value={retryMax}
              onChange={handleRetryMaxChange}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item label={locale === 'zh' ? '重试间隔 (秒)' : 'Retry Interval (s)'}>
            <InputNumber
              min={1}
              max={60}
              value={retryInterval}
              onChange={handleRetryIntervalChange}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </div>

        <Form.Item label={t('settings.primaryColor')}>
          <Space>
            <ColorPicker
              value={primaryColor || (themeMode === 'dark' ? DEFAULT_DARK_PRIMARY : DEFAULT_LIGHT_PRIMARY)}
              onChangeComplete={(c) => handleColorChange(c.toHexString())}
              showText
            />
            <Button size="small" onClick={handleResetColor}>
              {t('settings.resetColor')}
            </Button>
          </Space>
        </Form.Item>

        <Divider style={{ margin: '14px 0' }}>{t('settings.gpbSection')}</Divider>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <Form.Item label={t('settings.gpbLongs')}>
            <Select<GpbLongMode>
              value={gpbOptions.longs}
              onChange={(v) => updateGpb({ longs: v })}
              options={[
                { value: 'string', label: 'String' },
                { value: 'number', label: 'Number' }
              ]}
            />
          </Form.Item>
          <Form.Item label={t('settings.gpbEnums')}>
            <Select<GpbEnumMode>
              value={gpbOptions.enums}
              onChange={(v) => updateGpb({ enums: v })}
              options={[
                { value: 'string', label: 'String' },
                { value: 'number', label: 'Number' }
              ]}
            />
          </Form.Item>
          <Form.Item label={t('settings.gpbBytes')}>
            <Select<GpbBytesMode>
              value={gpbOptions.bytes}
              onChange={(v) => updateGpb({ bytes: v })}
              options={[
                { value: 'base64', label: 'Base64' },
                { value: 'hex', label: 'Hex' },
                { value: 'array', label: 'Array' }
              ]}
            />
          </Form.Item>
        </div>

        <Space size={24}>
          <Space>
            <Switch
              checked={gpbOptions.defaults}
              onChange={(checked) => updateGpb({ defaults: checked })}
            />
            <span>{t('settings.gpbDefaults')}</span>
          </Space>
          <Space>
            <Switch
              checked={gpbOptions.convertTs}
              onChange={(checked) => updateGpb({ convertTs: checked })}
            />
            <span>{t('settings.gpbConvertTs')}</span>
          </Space>
        </Space>
      </Form>
    </Modal>
  )
}
