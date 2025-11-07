/**
 * 配置模块统一导出
 * 集中管理所有配置相关的导出
 */

import env, { validateEnv } from './env.js'
import constants from './constants.js'

/**
 * 应用配置对象
 */
export const config = {
  // 环境配置
  env,
  // 常量
  constants,
  
  // API配置
  api: {
    baseURL: env.API_BASE_URL,
    prefix: env.API_PREFIX,
    timeout: env.API_TIMEOUT,
    retryCount: env.API_RETRY_COUNT,
    retryDelay: env.API_RETRY_DELAY,
    withCredentials: env.REQUEST_WITH_CREDENTIALS,
    // 完整的API基础URL
    get baseApiUrl() {
      return `${this.baseURL}${this.prefix}`
    }
  },
  
  // 应用信息
  app: {
    title: env.APP_TITLE,
    env: env.APP_ENV,
    version: env.APP_VERSION,
    isDev: env.isDev,
    isProd: env.isProd,
    isTest: env.isTest
  },
  
  // 功能开关
  features: {
    debug: env.DEBUG_MODE,
    consoleLog: env.ENABLE_CONSOLE_LOG
  }
}

// 导出环境配置验证函数
export { validateEnv }

// 导出环境变量和常量
export { env }
export { default as constants } from './constants.js'

// 默认导出配置对象
export default config

