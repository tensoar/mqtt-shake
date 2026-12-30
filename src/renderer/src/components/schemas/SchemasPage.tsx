import React, { useEffect, useState } from 'react'
import { Button, Empty, Space, Tag, Typography, Tabs, Table, Popconfirm, Alert, message } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
  CodeOutlined
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import AbsGpbSchema from '@shared/entity/AbsGpbSchema'
import { GpbSchemaInspection } from '@shared/types'
import { RootState } from '../../redux/store'
import {
  removeGpbSchema,
  selectGpbSchema,
  setGpbInspection,
  upsertGpbSchema
} from '../../redux/slice/GpbSlice'
import { gpbSchemaService } from '../../redux/actions'
import { useI18n } from '../../i18n/useI18n'
import { SchemaModal } from './SchemaModal'
import { GpbPlayground } from './GpbPlayground'

const { Title, Text } = Typography

export const SchemasPage: React.FC = () => {
  const dispatch = useDispatch()
  const { t } = useI18n()

  const schemas = useSelector((s: RootState) => s.gpb.schemas)
  const selectedId = useSelector((s: RootState) => s.gpb.selectedId)
  const inspections = useSelector((s: RootState) => s.gpb.inspections)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AbsGpbSchema | null>(null)
  const [inspecting, setInspecting] = useState(false)

  const selected = schemas.find((s) => s.id === selectedId)
  const inspection = selectedId ? inspections[selectedId] : undefined

  const runInspect = async (schemaId: number) => {
    setInspecting(true)
    try {
      const res = await window.api.callAction<GpbSchemaInspection>({
        action: 'gpb-inspect',
        schemaId
      })
      if (res.data) {
        dispatch(setGpbInspection({ schemaId, inspection: res.data }))
      }
    } finally {
      setInspecting(false)
    }
  }

  useEffect(() => {
    if (selectedId && !inspections[selectedId]) {
      void runInspect(selectedId)
    }
  }, [selectedId, inspections])

  const handleSave = async (values: AbsGpbSchema) => {
    const saved = await gpbSchemaService.save(values)
    dispatch(upsertGpbSchema(saved))
    if (saved.id) {
      dispatch(selectGpbSchema(saved.id))
      await runInspect(saved.id)
    }
    setModalOpen(false)
    setEditing(null)
    message.success(t('common.save'))
  }

  const handleDelete = async (id: number) => {
    await gpbSchemaService.remove(id)
    dispatch(removeGpbSchema(id))
    message.success(t('common.delete'))
  }

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Left Schema List */}
      <div
        style={{
          width: 280,
          height: '100%',
          flexShrink: 0,
          borderRight: '1px solid var(--border-color)',
          background: 'var(--bg-panel)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div
          style={{
            padding: '16px 16px 12px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Title level={5} style={{ margin: 0 }}>
            {t('nav.schemas')}
          </Title>
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            {t('common.create')}
          </Button>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {schemas.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('gpb.subtitle')} />
          ) : (
            schemas.map((s) => {
              const info = s.id ? inspections[s.id] : undefined
              return (
                <div
                  key={s.id}
                  className={`ms-sub-item ${selectedId === s.id ? 'active' : ''}`}
                  onClick={() => s.id && dispatch(selectGpbSchema(s.id))}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                      {s.sourceType === 'file' ? <FileTextOutlined /> : <CodeOutlined />}
                      <span style={{ fontWeight: 600, fontSize: 13.5 }}>{s.note || s.name}</span>
                    </div>
                    <Tag color={s.sourceType === 'file' ? 'blue' : 'cyan'} style={{ margin: 0, fontSize: 10.5 }}>
                      {s.sourceType}
                    </Tag>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text type="secondary" className="ms-mono" style={{ fontSize: 11.5 }} ellipsis>
                      {s.name}
                    </Text>
                    {info && (
                      <span style={{ fontSize: 11, color: info.valid ? '#10b981' : '#ef4444' }}>
                        {info.valid ? `${info.messageTypes.length} types` : 'err'}
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Right Studio Area */}
      <div style={{ flex: 1, minWidth: 0, overflow: 'auto', padding: '22px 26px' }}>
        {!selected ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty description={t('gpb.subtitle')}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                {t('gpb.add')}
              </Button>
            </Empty>
          </div>
        ) : (
          <div style={{ maxWidth: 1020, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <Space align="center">
                  <Title level={4} style={{ margin: 0 }}>
                    {selected.note || selected.name}
                  </Title>
                  {inspection?.valid && (
                    <Tag icon={<CheckCircleOutlined />} color="success">
                      {t('gpb.valid')}
                    </Tag>
                  )}
                  {inspection && !inspection.valid && (
                    <Tag icon={<CloseCircleOutlined />} color="error">
                      {t('gpb.invalid')}
                    </Tag>
                  )}
                </Space>
                <div>
                  <Text type="secondary" className="ms-mono" style={{ fontSize: 12 }}>
                    {selected.sourceType === 'file' ? selected.filePath : selected.name}
                    {inspection?.packageName ? ` · package ${inspection.packageName}` : ''}
                  </Text>
                </div>
              </div>

              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  loading={inspecting}
                  onClick={() => selected.id && void runInspect(selected.id)}
                >
                  {t('common.refresh')}
                </Button>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => {
                    setEditing(selected)
                    setModalOpen(true)
                  }}
                >
                  {t('common.edit')}
                </Button>
                <Popconfirm
                  title={t('common.confirmDelete')}
                  onConfirm={() => selected.id && void handleDelete(selected.id)}
                >
                  <Button danger icon={<DeleteOutlined />}>
                    {t('common.delete')}
                  </Button>
                </Popconfirm>
              </Space>
            </div>

            {inspection && !inspection.valid && (
              <Alert type="error" showIcon message={inspection.error || 'Invalid .proto schema'} />
            )}

            <div className="ms-card" style={{ padding: '12px 20px 20px' }}>
              <Tabs
                defaultActiveKey="types"
                items={[
                  {
                    key: 'types',
                    label: `${t('gpb.types')} (${inspection?.messageTypes.length ?? 0})`,
                    children: (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {(inspection?.messageTypes ?? []).map((mt) => (
                          <div key={mt.fullName}>
                            <div style={{ fontWeight: 600, marginBottom: 8 }} className="ms-mono">
                              message {mt.fullName}
                            </div>
                            <Table
                              size="small"
                              pagination={false}
                              rowKey="id"
                              dataSource={mt.fields}
                              columns={[
                                { title: '#', dataIndex: 'id', width: 52, className: 'ms-mono' },
                                { title: 'Field', dataIndex: 'name', className: 'ms-mono' },
                                { title: 'Type', dataIndex: 'type', className: 'ms-mono' },
                                {
                                  title: 'Rule',
                                  render: (_, f) => (
                                    <Space size={4}>
                                      {f.repeated && <Tag color="blue">repeated</Tag>}
                                      {f.map && <Tag color="purple">map&lt;{f.keyType}&gt;</Tag>}
                                      {f.required && <Tag color="red">required</Tag>}
                                      {!f.repeated && !f.map && !f.required && <Tag>optional</Tag>}
                                    </Space>
                                  )
                                }
                              ]}
                            />
                          </div>
                        ))}
                      </div>
                    )
                  },
                  {
                    key: 'enums',
                    label: `${t('gpb.enums')} (${inspection?.enums.length ?? 0})`,
                    children:
                      (inspection?.enums.length ?? 0) === 0 ? (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No enums" />
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                          {(inspection?.enums ?? []).map((en) => (
                            <div key={en.fullName}>
                              <div style={{ fontWeight: 600, marginBottom: 6 }} className="ms-mono">
                                enum {en.fullName}
                              </div>
                              <Space wrap>
                                {Object.entries(en.values).map(([k, v]) => (
                                  <Tag key={k} className="ms-mono">
                                    {k} = {v}
                                  </Tag>
                                ))}
                              </Space>
                            </div>
                          ))}
                        </div>
                      )
                  },
                  {
                    key: 'playground',
                    label: t('gpb.playground'),
                    children: <GpbPlayground schemaId={selected.id!} inspection={inspection} />
                  }
                ]}
              />
            </div>
          </div>
        )}
      </div>

      <SchemaModal
        open={modalOpen}
        initial={editing}
        onCancel={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSave}
      />
    </div>
  )
}
