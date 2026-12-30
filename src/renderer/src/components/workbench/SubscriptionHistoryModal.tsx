import React, { useMemo, useState } from 'react'
import { Modal, Input, Checkbox, Tag, Empty, Space, Typography, Button } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { DateTime } from 'luxon'
import { SubHistoryEntry } from './SubscriptionModal'
import { useI18n } from '../../i18n/useI18n'

const { Text } = Typography

interface SubscriptionHistoryModalProps {
  open: boolean
  connectionLabel: string
  history: SubHistoryEntry[]
  onCancel: () => void
  onAddSelected: (entries: SubHistoryEntry[]) => Promise<void>
}

export const SubscriptionHistoryModal: React.FC<SubscriptionHistoryModalProps> = ({
  open,
  connectionLabel,
  history,
  onCancel,
  onAddSelected
}) => {
  const { t, locale } = useI18n()
  const [keyword, setKeyword] = useState('')
  const [checkedTopics, setCheckedTopics] = useState<string[]>([])

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    if (!q) return history
    return history.filter(
      (h) => h.topic.toLowerCase().includes(q) || (h.note || '').toLowerCase().includes(q)
    )
  }, [history, keyword])

  const allChecked = filtered.length > 0 && filtered.every((h) => checkedTopics.includes(h.topic))

  const toggleAll = () => {
    if (allChecked) {
      const ids = new Set(filtered.map((h) => h.topic))
      setCheckedTopics((prev) => prev.filter((k) => !ids.has(k)))
    } else {
      const merged = new Set([...checkedTopics, ...filtered.map((h) => h.topic)])
      setCheckedTopics(Array.from(merged))
    }
  }

  const toggleOne = (topic: string) => {
    setCheckedTopics((prev) =>
      prev.includes(topic) ? prev.filter((k) => k !== topic) : [...prev, topic]
    )
  }

  const handleOk = async () => {
    const chosen = history.filter((h) => checkedTopics.includes(h.topic))
    if (chosen.length === 0) return
    await onAddSelected(chosen)
    setCheckedTopics([])
    setKeyword('')
  }

  return (
    <Modal
      open={open}
      title={`${t('sub.history')} · ${connectionLabel}`}
      onCancel={() => {
        setCheckedTopics([])
        setKeyword('')
        onCancel()
      }}
      width={560}
      destroyOnClose
      footer={
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {locale === 'zh'
              ? `已选 ${checkedTopics.length} 条`
              : `${checkedTopics.length} selected`}
          </Text>
          <Space>
            <Button onClick={onCancel}>{t('common.cancel')}</Button>
            <Button
              type="primary"
              disabled={checkedTopics.length === 0}
              onClick={() => void handleOk()}
            >
              {locale === 'zh' ? '批量添加订阅' : 'Add Selected'}
            </Button>
          </Space>
        </Space>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Input
            size="small"
            allowClear
            prefix={<SearchOutlined />}
            placeholder={t('common.search')}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ flex: 1 }}
          />
          {filtered.length > 0 && (
            <Checkbox checked={allChecked} onChange={toggleAll}>
              {locale === 'zh' ? '全选' : 'All'}
            </Checkbox>
          )}
        </div>

        <div
          style={{
            maxHeight: 340,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: 2
          }}
        >
          {filtered.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={locale === 'zh' ? '暂无订阅历史' : 'No subscription history'}
            />
          ) : (
            filtered.map((h) => {
              const checked = checkedTopics.includes(h.topic)
              return (
                <div
                  key={h.topic}
                  onClick={() => toggleOne(h.topic)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: `1px solid ${checked ? 'var(--brand-border)' : 'var(--border-color)'}`,
                    background: checked ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                    cursor: 'pointer',
                    transition: 'all 0.14s ease'
                  }}
                >
                  <Checkbox checked={checked} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span className="ms-mono ms-ellipsis" style={{ fontWeight: 600, fontSize: 12.5 }}>
                        {h.topic}
                      </span>
                      <Space size={4} style={{ flexShrink: 0 }}>
                        <Tag style={{ margin: 0, fontSize: 10, lineHeight: '15px', padding: '0 4px' }}>
                          QoS {h.qos}
                        </Tag>
                        <Tag
                          color={h.payloadType === 'gpb' ? 'purple' : 'default'}
                          style={{ margin: 0, fontSize: 10, lineHeight: '15px', padding: '0 4px' }}
                        >
                          {h.payloadType === 'plain_text' ? 'TXT' : h.payloadType.toUpperCase()}
                        </Tag>
                      </Space>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                      <span className="ms-ellipsis">{h.note || h.topic}</span>
                      <span className="ms-mono" style={{ flexShrink: 0 }}>
                        {DateTime.fromMillis(h.lastUsedAt).toFormat('MM-dd HH:mm')}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </Modal>
  )
}
