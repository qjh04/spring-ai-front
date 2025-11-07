/**
 * API模块统一导出
 * 集中管理所有API相关的导出
 */

export { chatStream } from './chat.js'
export { request, get, post, put, del } from './request.js'

export default {
  chat: {
    chatStream: () => import('./chat.js').then(m => m.chatStream)
  },
  request: () => import('./request.js').then(m => m.default)
}

