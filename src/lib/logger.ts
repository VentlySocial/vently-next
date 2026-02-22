import 'server-only'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
  area?: string
  action?: string
  [key: string]: unknown
}

const LOG_LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const minLevel: LogLevel = 'debug'

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVEL_ORDER[level] >= LOG_LEVEL_ORDER[minLevel]
}

function formatMessage(
  level: LogLevel,
  context: LogContext,
  message: string,
  meta?: Record<string, unknown>
): string {
  const parts = [new Date().toISOString(), level.toUpperCase(), message]
  const ctx = context.area ? `[${context.area}${context.action ? `:${context.action}` : ''}]` : ''
  if (ctx) parts.splice(2, 0, ctx)
  const out = parts.join(' ')
  const extra = { ...context, ...meta }
  const keys = Object.keys(extra).filter((k) => extra[k] !== undefined)
  if (keys.length > 0) {
    const safe: Record<string, unknown> = {}
    for (const k of keys) safe[k] = extra[k]
    return `${out} ${JSON.stringify(safe)}`
  }
  return out
}

function createLogger(area: string) {
  return {
    debug(message: string, context: LogContext = {}, meta?: Record<string, unknown>) {
      if (shouldLog('debug')) {
        console.debug(formatMessage('debug', { area, ...context }, message, meta))
      }
    },
    info(message: string, context: LogContext = {}, meta?: Record<string, unknown>) {
      if (shouldLog('info')) {
        console.info(formatMessage('info', { area, ...context }, message, meta))
      }
    },
    warn(message: string, context: LogContext = {}, meta?: Record<string, unknown>) {
      if (shouldLog('warn')) {
        console.warn(formatMessage('warn', { area, ...context }, message, meta))
      }
    },
    error(message: string, context: LogContext = {}, meta?: Record<string, unknown>) {
      if (shouldLog('error')) {
        console.error(formatMessage('error', { area, ...context }, message, meta))
      }
    },
  }
}

/** Redact phone for logs: only last 4 digits, or "missing" if invalid. Never log full number. */
export function redactPhone(phone: string | undefined | null): string {
  if (!phone || typeof phone !== 'string') return 'missing'
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return 'invalid'
  return `***${digits.slice(-4)}`
}

export const logger = {
  auth: createLogger('auth'),
  api: createLogger('api'),
  session: createLogger('session'),
  crypto: createLogger('crypto'),
  middleware: createLogger('middleware'),
  infra: createLogger('infra'),
}
