/**
 * 常量定义模块
 * 定义应用中使用的常量值
 */

/**
 * HTTP状态码
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503
}

/**
 * 存储键名
 */
export const STORAGE_KEYS = {
  CHAT_SESSIONS: 'chat_sessions',
  CHAT_MESSAGES_PREFIX: 'chat_messages_',
  USER_PREFERENCES: 'user_preferences'
}

/**
 * 消息类型
 */
export const MESSAGE_ROLE = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system'
}

/**
 * 请求状态
 */
export const REQUEST_STATUS = {
  PENDING: 'pending',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
}

/**
 * 事件类型
 */
export const EVENT_TYPES = {
  SESSION_CREATED: 'session_created',
  SESSION_DELETED: 'session_deleted',
  SESSION_SWITCHED: 'session_switched',
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received'
}

/**
 * 默认配置
 */
export const DEFAULT_CONFIG = {
  SESSION_TITLE_LENGTH: 20,
  MESSAGE_TIMEOUT: 30000,
  RETRY_DELAY: 1000,
  MAX_RETRY_COUNT: 3
}

/**
 * 日期时间格式
 */
export const DATE_FORMAT = {
  TIME: { hour: '2-digit', minute: '2-digit' },
  DATE: { month: 'short', day: 'numeric' },
  DATETIME: { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }
}

export default {
  HTTP_STATUS,
  STORAGE_KEYS,
  MESSAGE_ROLE,
  REQUEST_STATUS,
  EVENT_TYPES,
  DEFAULT_CONFIG,
  DATE_FORMAT
}

