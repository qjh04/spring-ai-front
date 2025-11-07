/**
 * 环境变量处理模块
 * 统一处理和管理环境变量，提供类型转换和默认值
 */

/**
 * 获取环境变量值
 * @param {string} key - 环境变量键名
 * @param {any} defaultValue - 默认值
 * @returns {string} 环境变量值
 */
function getEnvValue(key, defaultValue = '') {
  const value = import.meta.env[key]
  return value !== undefined ? value : defaultValue
}

/**
 * 获取布尔类型环境变量
 * @param {string} key - 环境变量键名
 * @param {boolean} defaultValue - 默认值
 * @returns {boolean} 布尔值
 */
function getEnvBoolean(key, defaultValue = false) {
  const value = getEnvValue(key, String(defaultValue))
  return value === 'true' || value === '1'
}

/**
 * 获取数字类型环境变量
 * @param {string} key - 环境变量键名
 * @param {number} defaultValue - 默认值
 * @returns {number} 数字值
 */
function getEnvNumber(key, defaultValue = 0) {
  const value = getEnvValue(key, String(defaultValue))
  const num = Number(value)
  return isNaN(num) ? defaultValue : num
}

/**
 * 环境配置对象
 */
export const env = {
  // 应用配置
  APP_TITLE: getEnvValue('VITE_APP_TITLE', 'Spring AI Chat'),
  APP_ENV: getEnvValue('VITE_APP_ENV', 'development'),
  APP_VERSION: getEnvValue('VITE_APP_VERSION', '1.0.0'),
  
  // API配置
  API_BASE_URL: getEnvValue('VITE_API_BASE_URL', 'http://localhost:8099'),
  API_PREFIX: getEnvValue('VITE_API_PREFIX', '/ai'),
  API_TIMEOUT: getEnvNumber('VITE_API_TIMEOUT', 30000),
  API_RETRY_COUNT: getEnvNumber('VITE_API_RETRY_COUNT', 3),
  API_RETRY_DELAY: getEnvNumber('VITE_API_RETRY_DELAY', 1000),
  
  // 功能开关
  DEBUG_MODE: getEnvBoolean('VITE_DEBUG_MODE', false),
  ENABLE_CONSOLE_LOG: getEnvBoolean('VITE_ENABLE_CONSOLE_LOG', true),
  
  // 请求配置
  REQUEST_WITH_CREDENTIALS: getEnvBoolean('VITE_REQUEST_WITH_CREDENTIALS', false),
  
  // 是否为开发环境
  isDev: import.meta.env.DEV,
  // 是否为生产环境
  isProd: import.meta.env.PROD,
  // 是否为测试环境
  isTest: getEnvValue('VITE_APP_ENV') === 'test'
}

/**
 * 验证必需的环境变量
 * @throws {Error} 如果必需的环境变量缺失
 */
export function validateEnv() {
  const requiredVars = ['VITE_API_BASE_URL']
  const missing = requiredVars.filter(key => !import.meta.env[key])
  
  if (missing.length > 0) {
    console.error('❌ 缺少必需的环境变量:', missing.join(', '))
    console.error('请检查 .env 文件配置')
    // 开发环境下抛出错误，生产环境下仅警告
    if (env.isDev) {
      throw new Error(`缺少必需的环境变量: ${missing.join(', ')}`)
    }
  }
}

// 开发环境下打印环境配置信息
if (env.isDev && env.ENABLE_CONSOLE_LOG) {
  console.log('📦 环境配置:', {
    env: env.APP_ENV,
    apiBaseUrl: env.API_BASE_URL,
    debugMode: env.DEBUG_MODE
  })
}

// 自动验证环境变量
validateEnv()

export default env

