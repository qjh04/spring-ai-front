<template>
  <div class="chat-app">
    <!-- 左侧会话列表 -->
    <div class="sidebar">
      <div class="sidebar-header">
        <h2>💬 聊天记录</h2>
        <button @click="createNewSession" class="new-chat-btn" title="新建聊天">
          ➕
        </button>
      </div>
      <div class="session-list">
        <div
          v-for="session in sessions"
          :key="session.id"
          :class="['session-item', { active: currentSessionId === session.id }]"
          @click="switchSession(session.id)"
        >
          <div class="session-content">
            <div class="session-title">{{ session.title || '新对话' }}</div>
            <div class="session-time">{{ formatSessionTime(session.updatedAt) }}</div>
          </div>
          <button
            @click.stop="deleteSession(session.id)"
            class="delete-btn"
            title="删除会话"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>

    <!-- 右侧聊天区域 -->
    <div class="chat-container">
      <div class="chat-header">
        <h1>🤖 AI 聊天助手</h1>
        <p class="subtitle">基于 Spring AI 的智能对话系统</p>
      </div>

      <div class="chat-messages" ref="messagesContainer">
        <div
          v-for="(message, index) in messages"
          :key="index"
          :class="['message', message.role]"
        >
          <div class="message-avatar">
            <span v-if="message.role === 'user'">👤</span>
            <span v-else>🤖</span>
          </div>
          <div class="message-content">
            <div class="message-text" v-if="message.content" v-html="formatMessage(message.content)"></div>
            <div class="message-text message-text-empty" v-else>
              <span class="typing-dots">
                <span>.</span><span>.</span><span>.</span>
              </span>
            </div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
        </div>
      </div>

      <div class="chat-input-container">
        <div class="input-wrapper">
          <textarea
            v-model="inputMessage"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.shift.enter.exact="inputMessage += '\n'"
            placeholder="输入您的问题... (Enter发送, Shift+Enter换行)"
            class="chat-input"
            :disabled="isLoading"
            rows="1"
            ref="inputRef"
          ></textarea>
          <button
            @click="sendMessage"
            :disabled="!inputMessage.trim() || isLoading"
            class="send-button"
          >
            <span v-if="!isLoading">发送</span>
            <span v-else>发送中...</span>
          </button>
        </div>
        <div class="input-footer">
          <span class="session-id">会话ID: {{ currentSessionId || '未创建' }}</span>
          <button @click="clearMessages" class="clear-button">清空当前对话</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch, onMounted } from 'vue'
import { chatStream } from '../api/chat.js'
import { setStorage, getStorage, removeStorage } from '../utils/storage.js'
import { STORAGE_KEYS } from '../config/constants.js'
import config from '../config/index.js'

// 生成 UUID 的函数
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// 会话数据结构
const sessions = ref([])
const currentSessionId = ref(null)
const messages = ref([])
const inputMessage = ref('')
const isLoading = ref(false)
const messagesContainer = ref(null)
const inputRef = ref(null)

// 当前流式响应的消息索引
let currentStreamMessageIndex = null

// 从本地存储加载会话列表
const loadSessions = () => {
  const saved = getStorage(STORAGE_KEYS.CHAT_SESSIONS, [])
  if (Array.isArray(saved) && saved.length > 0) {
    sessions.value = saved
    // 按更新时间倒序排列
    sessions.value.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }
}

// 保存会话列表到本地存储
const saveSessions = () => {
  setStorage(STORAGE_KEYS.CHAT_SESSIONS, sessions.value)
}

// 从本地存储加载当前会话的消息
const loadSessionMessages = (sessionId) => {
  const key = `${STORAGE_KEYS.CHAT_MESSAGES_PREFIX}${sessionId}`
  const saved = getStorage(key, [])
  messages.value = Array.isArray(saved) ? saved : []
}

// 保存当前会话的消息到本地存储
const saveSessionMessages = (sessionId) => {
  const key = `${STORAGE_KEYS.CHAT_MESSAGES_PREFIX}${sessionId}`
  setStorage(key, messages.value)
}

// 创建新会话
const createNewSession = () => {
  const newSessionId = generateUUID()
  const newSession = {
    id: newSessionId,
    title: '新对话',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  sessions.value.unshift(newSession)
  saveSessions()
  switchSession(newSessionId)
}

// 切换会话
const switchSession = (sessionId) => {
  // 保存当前会话的消息
  if (currentSessionId.value) {
    saveSessionMessages(currentSessionId.value)
  }
  
  currentSessionId.value = sessionId
  loadSessionMessages(sessionId)
  
  // 更新会话的更新时间
  const session = sessions.value.find(s => s.id === sessionId)
  if (session) {
    session.updatedAt = new Date().toISOString()
    saveSessions()
  }
  
  nextTick(() => {
    scrollToBottom()
  })
}

// 删除会话
const deleteSession = (sessionId) => {
  if (confirm('确定要删除这个会话吗？')) {
    // 从列表中移除
    sessions.value = sessions.value.filter(s => s.id !== sessionId)
    saveSessions()
    
    // 删除本地存储的消息
    removeStorage(`${STORAGE_KEYS.CHAT_MESSAGES_PREFIX}${sessionId}`)
    
    // 如果删除的是当前会话，切换到第一个会话或创建新会话
    if (currentSessionId.value === sessionId) {
      if (sessions.value.length > 0) {
        switchSession(sessions.value[0].id)
      } else {
        currentSessionId.value = null
        messages.value = []
      }
    }
  }
}

// 更新会话标题（根据第一条用户消息）
const updateSessionTitle = (sessionId, firstMessage) => {
  const session = sessions.value.find(s => s.id === sessionId)
  if (session && session.title === '新对话') {
    // 取前20个字符作为标题
    session.title = firstMessage.substring(0, 20) + (firstMessage.length > 20 ? '...' : '')
    session.updatedAt = new Date().toISOString()
    saveSessions()
  }
}

// 发送消息
const sendMessage = async () => {
  const question = inputMessage.value.trim()
  if (!question || isLoading.value) return

  // 如果没有当前会话，创建新会话
  if (!currentSessionId.value) {
    createNewSession()
    await nextTick()
  }

  // 如果是新会话的第一条消息，更新标题
  const session = sessions.value.find(s => s.id === currentSessionId.value)
  if (session && session.title === '新对话' && messages.value.length === 0) {
    updateSessionTitle(currentSessionId.value, question)
  }

  // 添加用户消息
  messages.value.push({
    role: 'user',
    content: question,
    timestamp: new Date()
  })

  // 保存消息
  saveSessionMessages(currentSessionId.value)

  // 清空输入框
  inputMessage.value = ''
  
  // 调整输入框高度
  nextTick(() => {
    if (inputRef.value) {
      inputRef.value.style.height = 'auto'
    }
  })

  // 滚动到底部
  scrollToBottom()

  isLoading.value = true

  try {
    // 使用流式响应
    await handleStreamResponse(question, currentSessionId.value)
  } catch (error) {
    console.error('发送消息失败:', error)
    messages.value.push({
      role: 'assistant',
      content: '抱歉，发生了错误：' + (error.message || '未知错误'),
      timestamp: new Date()
    })
    saveSessionMessages(currentSessionId.value)
    isLoading.value = false
  } finally {
    // 确保如果出错也要重置状态
    if (isLoading.value) {
      isLoading.value = false
    }
    currentStreamMessageIndex = null
    scrollToBottom()
  }
}

// 处理流式响应
const handleStreamResponse = (question, sessionId) => {
  return new Promise((resolve, reject) => {
    // 创建占位消息
    messages.value.push({
      role: 'assistant',
      content: '',
      timestamp: new Date()
    })
    currentStreamMessageIndex = messages.value.length - 1
    
    // 占位消息已创建，立即隐藏loading指示器
    isLoading.value = false

    chatStream(
      question,
      sessionId,
      // onMessage - 接收流式数据
      (chunk) => {
        if (currentStreamMessageIndex !== null) {
          messages.value[currentStreamMessageIndex].content += chunk
          // 实时保存消息
          saveSessionMessages(sessionId)
          scrollToBottom()
        }
      },
      // onError - 错误处理
      (error) => {
        if (currentStreamMessageIndex !== null) {
          const errorMsg = '❌ 错误: ' + (error.message || '流式响应中断')
          if (!messages.value[currentStreamMessageIndex].content) {
            messages.value[currentStreamMessageIndex].content = errorMsg
          } else {
            messages.value[currentStreamMessageIndex].content += '\n\n' + errorMsg
          }
          saveSessionMessages(sessionId)
          scrollToBottom()
        }
        reject(error)
      },
      // onComplete - 完成处理
      () => {
        // 更新会话的更新时间
        const session = sessions.value.find(s => s.id === sessionId)
        if (session) {
          session.updatedAt = new Date().toISOString()
          saveSessions()
        }
        saveSessionMessages(sessionId)
        currentStreamMessageIndex = null
        resolve()
      }
    )
  })
}

// 清空当前会话的消息
const clearMessages = () => {
  if (confirm('确定要清空当前对话吗？')) {
    messages.value = []
    if (currentSessionId.value) {
      saveSessionMessages(currentSessionId.value)
    }
  }
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 格式化消息内容（支持换行）
const formatMessage = (content) => {
  if (!content) return ''
  return content
    .replace(/\n/g, '<br>')
    .replace(/ /g, '&nbsp;')
}

// 格式化时间
const formatTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

// 格式化会话时间
const formatSessionTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const now = new Date()
  const diff = now - d
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

// 监听输入框高度变化
watch(inputMessage, () => {
  nextTick(() => {
    if (inputRef.value) {
      inputRef.value.style.height = 'auto'
      inputRef.value.style.height = inputRef.value.scrollHeight + 'px'
    }
  })
})

// 组件挂载时加载会话列表
onMounted(() => {
  loadSessions()
  // 如果有会话，切换到第一个
  if (sessions.value.length > 0) {
    switchSession(sessions.value[0].id)
  }
})
</script>

<style scoped>
.chat-app {
  display: flex;
  height: 100vh;
  background: #f5f7fa;
}

/* 左侧边栏 */
.sidebar {
  width: 280px;
  background: white;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #333;
}

.new-chat-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.new-chat-btn:hover {
  transform: scale(1.1);
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.session-item {
  padding: 12px;
  margin-bottom: 4px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.2s;
}

.session-item:hover {
  background: #f5f7fa;
}

.session-item.active {
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  border: 1px solid #667eea;
}

.session-content {
  flex: 1;
  min-width: 0;
}

.session-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.session-time {
  font-size: 12px;
  color: #999;
}

.delete-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  opacity: 0;
  transition: opacity 0.2s;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.session-item:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  transform: scale(1.2);
}

/* 右侧聊天区域 */
.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: calc(100vw - 280px);
  background: white;
  overflow: hidden;
}

.chat-header {
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
}

.chat-header h1 {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
}

.chat-header .subtitle {
  font-size: 14px;
  opacity: 0.9;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: #f5f7fa;
}

.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.message {
  display: flex;
  margin-bottom: 24px;
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
  margin: 0 12px;
}

.message.user .message-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.message.assistant .message-avatar {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.message-content {
  max-width: 70%;
  min-width: 100px;
}

.message.user .message-content {
  text-align: right;
}

.message-text {
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.6;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.message.user .message-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message.assistant .message-text {
  background: white;
  color: #333;
  border: 1px solid #e0e0e0;
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.message-text-empty {
  min-height: 20px;
  display: flex;
  align-items: center;
}

.typing-dots {
  display: inline-flex;
  gap: 4px;
  color: #999;
}

.typing-dots span {
  animation: typing-dot 1.4s infinite;
}

.typing-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing-dot {
  0%, 60%, 100% {
    opacity: 0.3;
  }
  30% {
    opacity: 1;
  }
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 6px;
  padding: 0 4px;
}

.chat-input-container {
  padding: 20px;
  background: white;
  border-top: 1px solid #e0e0e0;
}

.input-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.chat-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 14px;
  font-family: inherit;
  resize: none;
  max-height: 120px;
  overflow-y: auto;
  transition: border-color 0.3s;
}

.chat-input:focus {
  outline: none;
  border-color: #667eea;
}

.chat-input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.send-button {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  white-space: nowrap;
}

.send-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.send-button:active:not(:disabled) {
  transform: translateY(0);
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.session-id {
  font-size: 12px;
  color: #999;
}

.clear-button {
  padding: 6px 12px;
  background: #f5f5f5;
  color: #666;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.clear-button:hover {
  background: #e0e0e0;
}

@media (max-width: 768px) {
  .sidebar {
    width: 240px;
  }
  
  .chat-container {
    max-width: calc(100vw - 240px);
  }
  
  .message-content {
    max-width: 85%;
  }
  
  .chat-header h1 {
    font-size: 24px;
  }
}
</style>

