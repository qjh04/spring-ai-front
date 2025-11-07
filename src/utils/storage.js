/**
 * 本地存储工具
 * 封装 localStorage 操作，提供类型安全和错误处理
 */

/**
 * 存储数据到 localStorage
 * @param {string} key - 存储键名
 * @param {any} value - 存储值
 * @returns {boolean} 是否成功
 */
export function setStorage(key, value) {
  try {
    const serializedValue = JSON.stringify(value)
    localStorage.setItem(key, serializedValue)
    return true
  } catch (error) {
    console.error(`存储数据失败 [${key}]:`, error)
    return false
  }
}

/**
 * 从 localStorage 获取数据
 * @param {string} key - 存储键名
 * @param {any} defaultValue - 默认值
 * @returns {any} 存储的值或默认值
 */
export function getStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key)
    if (item === null) {
      return defaultValue
    }
    return JSON.parse(item)
  } catch (error) {
    console.error(`获取数据失败 [${key}]:`, error)
    return defaultValue
  }
}

/**
 * 从 localStorage 删除数据
 * @param {string} key - 存储键名
 * @returns {boolean} 是否成功
 */
export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error(`删除数据失败 [${key}]:`, error)
    return false
  }
}

/**
 * 清空所有 localStorage 数据
 * @returns {boolean} 是否成功
 */
export function clearStorage() {
  try {
    localStorage.clear()
    return true
  } catch (error) {
    console.error('清空存储失败:', error)
    return false
  }
}

/**
 * 检查 localStorage 是否可用
 * @returns {boolean} 是否可用
 */
export function isStorageAvailable() {
  try {
    const testKey = '__storage_test__'
    localStorage.setItem(testKey, 'test')
    localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

export default {
  setStorage,
  getStorage,
  removeStorage,
  clearStorage,
  isStorageAvailable
}

