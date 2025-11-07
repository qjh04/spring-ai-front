/**
 * 统一请求封装模块
 * 基于 fetch API 封装，提供统一的请求处理、错误处理和重试机制
 */

import config from '../config/index.js'

/**
 * 请求重试函数
 * @param {Function} fn - 要重试的函数
 * @param {number} retries - 重试次数
 * @param {number} delay - 重试延迟（毫秒）
 * @returns {Promise} 请求结果
 */
async function retryRequest(fn, retries, delay) {
  try {
    return await fn()
  } catch (error) {
    if (retries > 0) {
      if (config.features.debug) {
        console.log(`请求失败，${delay}ms后重试，剩余重试次数: ${retries}`)
      }
      await new Promise(resolve => setTimeout(resolve, delay))
      return retryRequest(fn, retries - 1, delay)
    }
    throw error
  }
}

/**
 * 创建请求头
 * @param {object} customHeaders - 自定义请求头
 * @returns {Headers} 请求头对象
 */
function createHeaders(customHeaders = {}) {
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...customHeaders
  })
  return headers
}

/**
 * 处理响应
 * @param {Response} response - 响应对象
 * @returns {Promise} 处理后的响应
 */
async function handleResponse(response) {
  if (!response.ok) {
    const errorText = await response.text().catch(() => '未知错误')
    throw new Error(`HTTP错误 ${response.status}: ${errorText}`)
  }
  return response
}

/**
 * 通用请求方法
 * @param {string} url - 请求URL
 * @param {object} options - 请求选项
 * @returns {Promise} 请求结果
 */
export async function request(url, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body,
    timeout = config.api.timeout,
    retry = true,
    ...restOptions
  } = options

  // 构建完整URL
  const fullUrl = url.startsWith('http') ? url : `${config.api.baseApiUrl}${url}`

  // 创建请求配置
  const requestOptions = {
    method,
    headers: createHeaders(headers),
    ...restOptions
  }

  // 添加请求体
  if (body && method !== 'GET' && method !== 'HEAD') {
    requestOptions.body = typeof body === 'string' ? body : JSON.stringify(body)
  }

  // 创建请求函数
  const makeRequest = async () => {
    // 创建超时控制器
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    try {
      const response = await fetch(fullUrl, {
        ...requestOptions,
        signal: controller.signal
      })
      clearTimeout(timeoutId)
      return handleResponse(response)
    } catch (error) {
      clearTimeout(timeoutId)
      if (error.name === 'AbortError') {
        throw new Error(`请求超时 (${timeout}ms)`)
      }
      throw error
    }
  }

  // 执行请求（带重试）
  if (retry) {
    return retryRequest(
      makeRequest,
      config.api.retryCount,
      config.api.retryDelay
    )
  }

  return makeRequest()
}

/**
 * GET 请求
 * @param {string} url - 请求URL
 * @param {object} options - 请求选项
 * @returns {Promise} 请求结果
 */
export function get(url, options = {}) {
  return request(url, { ...options, method: 'GET' })
}

/**
 * POST 请求
 * @param {string} url - 请求URL
 * @param {object} data - 请求数据
 * @param {object} options - 请求选项
 * @returns {Promise} 请求结果
 */
export function post(url, data, options = {}) {
  return request(url, {
    ...options,
    method: 'POST',
    body: data
  })
}

/**
 * PUT 请求
 * @param {string} url - 请求URL
 * @param {object} data - 请求数据
 * @param {object} options - 请求选项
 * @returns {Promise} 请求结果
 */
export function put(url, data, options = {}) {
  return request(url, {
    ...options,
    method: 'PUT',
    body: data
  })
}

/**
 * DELETE 请求
 * @param {string} url - 请求URL
 * @param {object} options - 请求选项
 * @returns {Promise} 请求结果
 */
export function del(url, options = {}) {
  return request(url, { ...options, method: 'DELETE' })
}

export default {
  request,
  get,
  post,
  put,
  delete: del
}

