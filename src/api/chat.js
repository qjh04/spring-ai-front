/**
 * 聊天API模块
 * 提供流式聊天接口
 */

import config from '../config/index.js'

/**
 * 流式聊天接口
 * @param {string} question - 用户问题
 * @param {string} sessionId - 会话ID
 * @param {function} onMessage - 接收消息的回调函数
 * @param {function} onError - 错误回调函数
 * @param {function} onComplete - 完成回调函数
 */
export function chatStream(question, sessionId, onMessage, onError, onComplete) {
  // 构建API URL
  // 开发环境使用相对路径（通过代理），生产环境使用完整URL
  // baseApiUrl 已经包含了 prefix，所以不需要重复添加
  const apiUrl = config.app.isDev 
    ? `${config.api.prefix}/chat/stream`
    : `${config.api.baseApiUrl}/chat/stream`
  
  if (config.features.debug) {
    console.log('📤 发送流式请求:', { apiUrl, question, sessionId, env: config.app.env })
  }

  // 创建超时控制器（兼容性处理）
  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
    if (config.features.debug) {
      console.warn('⏱️ 请求超时:', config.api.timeout)
    }
  }, config.api.timeout)

  fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream'
    },
    body: JSON.stringify({
      question: question,
      sessionId: sessionId
    }),
    signal: controller.signal
  })
    .then(response => {
      clearTimeout(timeoutId)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      function readStream() {
        reader.read().then(({ done, value }) => {
          if (done) {
            // 处理缓冲区中剩余的数据
            if (buffer.trim()) {
              parseSSEBuffer(buffer, onMessage)
              buffer = ''
            }
            if (onComplete) {
              onComplete()
            }
            return
          }

          // 解码数据
          const chunk = decoder.decode(value, { stream: true })
          buffer += chunk

          // 处理SSE格式：data: xxx\n\n
          // 按双换行符分割完整的SSE消息
          const parts = buffer.split('\n\n')
          // 保留最后一部分（可能不完整）
          buffer = parts.pop() || ''

          // 处理完整的SSE消息
          for (const part of parts) {
            parseSSEBuffer(part, onMessage)
          }

          readStream()
        }).catch(error => {
          console.error('读取流失败:', error)
          if (onError) {
            onError(error)
          }
        })
      }

      // 解析SSE缓冲区的辅助函数
      function parseSSEBuffer(buffer, onMessage) {
        if (!buffer || !onMessage) return
        
        // 清理所有重复的 "data:" 前缀
        let cleanedBuffer = buffer.replace(/^(data:\s*)+/gm, 'data: ')
        
        const lines = cleanedBuffer.split('\n')
        for (const line of lines) {
          if (!line.trim()) continue
          
          // 跳过注释行
          if (line.startsWith(':')) continue
          
          // 处理 SSE 格式: data: <content>
          if (line.startsWith('data: ')) {
            let content = line.substring(6) // 移除 "data: " 前缀
            
            // 再次清理内容中可能存在的 "data:" 前缀（防止重复）
            content = content.replace(/^(data:\s*)+/g, '').trim()
            
            if (content) {
              onMessage(content)
            }
          } else {
            // 非标准SSE格式的数据（兼容处理）
            // 如果包含 "data:" 前缀，清理它
            let content = line.trim()
            if (content) {
              // 移除所有 "data:" 前缀
              content = content.replace(/^(data:\s*)+/g, '').trim()
              if (content) {
                onMessage(content)
              }
            }
          }
        }
      }

      readStream()
    })
    .catch(error => {
      clearTimeout(timeoutId)
      if (error.name === 'AbortError') {
        const timeoutError = new Error(`请求超时 (${config.api.timeout}ms)`)
        console.error('流式请求超时:', timeoutError)
        if (onError) {
          onError(timeoutError)
        }
      } else {
        console.error('流式请求失败:', error)
        if (onError) {
          onError(error)
        }
      }
    })
}

