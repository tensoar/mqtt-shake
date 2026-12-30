import { IMqttMessage } from '@shared/types'
import { DateTime } from 'luxon'

function escapeCsv(val: string | number): string {
  const s = String(val ?? '')
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportMessagesJson(messages: IMqttMessage[], name: string): void {
  const stamp = DateTime.now().toFormat('yyyyLLdd_HHmmss')
  const blob = new Blob([JSON.stringify(messages, null, 2)], { type: 'application/json;charset=utf-8' })
  downloadBlob(blob, `${name.replace(/[^\w-]+/g, '_')}_${stamp}.json`)
}

export function exportMessagesCsv(messages: IMqttMessage[], name: string): void {
  const stamp = DateTime.now().toFormat('yyyyLLdd_HHmmss')
  const headers = ['Time', 'Direction', 'Topic', 'QoS', 'Retain', 'Format', 'Size(B)', 'Payload']
  const rows = messages.map((m) => [
    DateTime.fromMillis(m.timestamp).toFormat('yyyy-LL-dd HH:mm:ss.SSS'),
    m.direction,
    m.topic,
    m.qos,
    m.retain ? 'true' : 'false',
    m.format,
    m.sizeBytes,
    m.parsedJson ?? m.rawText
  ])
  const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `${name.replace(/[^\w-]+/g, '_')}_${stamp}.csv`)
}
