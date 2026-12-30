export const DEFAULT_LIGHT_PRIMARY = '#0f766e'
export const DEFAULT_DARK_PRIMARY = '#14b8a6'

export const DEFAULT_MAX_MESSAGES = 10000
export const DEFAULT_SUB_HISTORY_LIMIT = 100
export const DEFAULT_GPB_DECODE_OPTIONS = {
  longs: 'number' as const,
  enums: 'string' as const,
  defaults: true,
  bytes: 'base64' as const,
  convertTs: true
}

export const DEFAULT_RETRY_MAX = 3
export const DEFAULT_RETRY_INTERVAL_SEC = 3
