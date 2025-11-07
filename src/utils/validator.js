/**
 * 配置验证工具
 * 提供配置项验证功能
 */

/**
 * 验证URL格式
 * @param {string} url - 待验证的URL
 * @returns {boolean} 是否为有效的URL
 */
export function isValidUrl(url) {
  if (!url || typeof url !== 'string') {
    return false
  }
  
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * 验证端口号
 * @param {number|string} port - 待验证的端口号
 * @returns {boolean} 是否为有效的端口号
 */
export function isValidPort(port) {
  const portNum = Number(port)
  return !isNaN(portNum) && portNum > 0 && portNum <= 65535
}

/**
 * 验证超时时间
 * @param {number|string} timeout - 待验证的超时时间（毫秒）
 * @returns {boolean} 是否为有效的超时时间
 */
export function isValidTimeout(timeout) {
  const timeoutNum = Number(timeout)
  return !isNaN(timeoutNum) && timeoutNum > 0
}

/**
 * 验证API配置
 * @param {object} apiConfig - API配置对象
 * @returns {object} 验证结果 { valid: boolean, errors: string[] }
 */
export function validateApiConfig(apiConfig) {
  const errors = []
  
  if (!apiConfig.baseURL) {
    errors.push('API baseURL 不能为空')
  } else if (!isValidUrl(apiConfig.baseURL)) {
    errors.push('API baseURL 格式无效')
  }
  
  if (apiConfig.timeout && !isValidTimeout(apiConfig.timeout)) {
    errors.push('API timeout 必须大于0')
  }
  
  if (apiConfig.retryCount !== undefined) {
    const retryCount = Number(apiConfig.retryCount)
    if (isNaN(retryCount) || retryCount < 0) {
      errors.push('API retryCount 必须是非负整数')
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

export default {
  isValidUrl,
  isValidPort,
  isValidTimeout,
  validateApiConfig
}

