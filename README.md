# Spring AI 聊天前端项目

基于 Vue 3 + Vite 的 AI 聊天前端应用，支持流式对话功能和会话管理。

## 📋 目录

- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [环境配置](#环境配置)
- [安装和运行](#安装和运行)
- [使用说明](#使用说明)
- [API 接口](#api-接口)
- [构建和部署](#构建和部署)
- [注意事项](#注意事项)

## 功能特性

- ✅ 流式对话显示
- ✅ 用户消息输入
- ✅ 会话管理（创建、切换、删除）
- ✅ 消息历史记录（本地存储）
- ✅ UUID 会话标识
- ✅ 美观的现代化 UI 界面
- ✅ 响应式设计，支持移动端

## 技术栈

- Vue 3 (Composition API)
- Vite
- Fetch API (用于流式响应)

## 项目结构

```
spring-ai-front/
├── src/
│   ├── api/                 # API 模块
│   │   ├── index.js        # API 统一导出
│   │   ├── request.js      # 统一请求封装
│   │   └── chat.js         # 聊天 API 接口
│   ├── config/              # 配置模块
│   │   ├── index.js        # 配置统一导出
│   │   ├── env.js          # 环境变量处理
│   │   └── constants.js    # 常量定义
│   ├── utils/               # 工具函数
│   │   ├── storage.js      # 存储工具
│   │   └── validator.js    # 配置验证工具
│   ├── components/
│   │   └── Chat.vue        # 聊天组件
│   ├── App.vue             # 主应用组件
│   ├── main.js             # 应用入口
│   └── style.css           # 全局样式
├── .env.development        # 开发/测试环境配置
├── .env.production         # 生产环境配置
├── index.html              # HTML 模板
├── vite.config.js          # Vite 配置
└── package.json            # 项目依赖
```

## 环境配置

### 环境变量文件

项目支持多环境配置，通过环境变量文件管理不同环境的配置：

- **`.env.development`** - 开发/测试环境配置
- **`.env.production`** - 生产环境配置

### 配置说明

#### 开发/测试环境 (`.env.development`)

```bash
# 应用配置
VITE_APP_TITLE=Spring AI Chat (开发环境)
VITE_APP_ENV=development
VITE_APP_VERSION=1.0.0

# API配置 - 本地调试使用 localhost
VITE_API_BASE_URL=http://localhost:8099
VITE_API_PREFIX=/ai
VITE_API_TIMEOUT=30000
VITE_API_RETRY_COUNT=3
VITE_API_RETRY_DELAY=1000

# 功能开关
VITE_DEBUG_MODE=true
VITE_ENABLE_CONSOLE_LOG=true
```

#### 生产环境 (`.env.production`)

```bash
# 应用配置
VITE_APP_TITLE=Spring AI Chat
VITE_APP_ENV=production
VITE_APP_VERSION=1.0.0

# API配置 - 生产环境使用指定IP
VITE_API_BASE_URL=http://192.144.173.100:8099
VITE_API_PREFIX=/ai
VITE_API_TIMEOUT=30000
VITE_API_RETRY_COUNT=3
VITE_API_RETRY_DELAY=1000

# 功能开关
VITE_DEBUG_MODE=false
VITE_ENABLE_CONSOLE_LOG=false
```

### 配置项说明

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `VITE_APP_TITLE` | 应用标题 | Spring AI Chat |
| `VITE_APP_ENV` | 环境标识 | development |
| `VITE_API_BASE_URL` | API 基础地址 | http://localhost:8099 |
| `VITE_API_PREFIX` | API 路径前缀 | /ai |
| `VITE_API_TIMEOUT` | 请求超时时间(ms) | 30000 |
| `VITE_API_RETRY_COUNT` | 请求重试次数 | 3 |
| `VITE_DEBUG_MODE` | 调试模式 | false |
| `VITE_ENABLE_CONSOLE_LOG` | 启用控制台日志 | true |

### 本地覆盖配置

如果需要本地覆盖某些配置，可以创建 `.env.local` 文件（该文件不会被 Git 跟踪）：

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:8099
```

⚠️ **注意**: `.env.local` 文件优先级最高，会覆盖 `.env.development` 或 `.env.production` 中的相同配置。

## 安装和运行

### 1. 安装依赖

```bash
cd D:\sourcecode\CODE_VUE\spring-ai-front
npm install
```

### 2. 配置环境变量

根据实际需求修改 `.env.development` 或 `.env.production` 文件中的配置。

### 3. 启动开发服务器

```bash
npm run dev
```

前端应用将在 `http://localhost:3001` 启动。

### 4. 确保后端服务运行

- **开发环境**: 确保后端 Spring Boot 应用运行在 `http://localhost:8099`
- **生产环境**: 确保后端服务运行在配置的服务器地址（如 `http://192.144.173.100:8099`）

## 使用说明

1. **新建会话**：点击左侧 ➕ 按钮创建新会话
2. **切换会话**：点击左侧会话列表中的任意会话
3. **删除会话**：鼠标悬停在会话项上，点击 🗑️ 按钮
4. **输入消息**：在输入框中输入您的问题
5. **发送消息**：
   - 按 `Enter` 键发送消息
   - 按 `Shift + Enter` 换行
   - 或点击"发送"按钮
6. **清空对话**：点击"清空当前对话"按钮清除当前会话的消息

## API 接口

### 流式聊天接口
- **URL**: `POST /ai/chat/stream`
- **请求体**: JSON 格式
  ```json
  {
    "question": "用户问题",
    "sessionId": "会话ID（UUID）"
  }
  ```
- **响应**: Server-Sent Events (SSE) 格式的流式数据

## 构建和部署

### 构建脚本说明

| 命令 | 说明 | 环境 |
|------|------|------|
| `npm run dev` | 启动开发服务器 | development |
| `npm run build` | 构建生产版本 | production |
| `npm run build:prod` | 构建生产版本 | production |
| `npm run build:test` | 构建测试版本 | development |
| `npm run preview` | 预览构建产物 | - |
| `npm run preview:prod` | 预览生产构建 | production |
| `npm run preview:test` | 预览测试构建 | development |

### 构建生产版本

#### 1. 配置生产环境变量

在构建前，确保 `.env.production` 文件中的配置正确：

```bash
VITE_API_BASE_URL=http://192.144.173.100:8099
```

#### 2. 构建

```bash
# 构建生产版本
npm run build:prod

# 或使用默认构建命令
npm run build
```

构建产物将输出到 `dist` 目录。

#### 3. 预览构建产物

```bash
# 预览生产构建
npm run preview:prod

# 或预览测试构建
npm run preview:test
```

### 部署

详细的部署说明请参考 [DEPLOY.md](./DEPLOY.md) 文件。

支持的部署方式：
- Nginx（推荐）
- Apache
- Node.js 服务器
- Docker

### 环境切换

项目会根据构建时指定的模式（`--mode`）自动加载对应的环境变量文件：

- `--mode development` → 加载 `.env.development`
- `--mode production` → 加载 `.env.production`

## 注意事项

1. **环境配置**: 确保根据实际部署环境修改 `.env.development` 或 `.env.production` 文件
2. **CORS 配置**: 确保后端已配置 CORS，允许前端跨域请求
3. **API 地址**: 开发环境使用代理，生产环境直接请求配置的 API 地址
4. **后端服务**: 确保后端 Spring Boot 应用正常运行
5. **数据存储**: 会话数据存储在浏览器本地存储中，清除浏览器数据会丢失会话记录
6. **浏览器兼容**: 需要支持 Fetch API 和 ReadableStream

## 企业级特性

### 1. 统一配置管理
- 环境变量集中管理
- 配置验证和错误提示
- 支持多环境切换

### 2. 请求封装
- 统一的请求处理
- 自动重试机制
- 超时控制
- 错误处理

### 3. 代码规范
- 模块化设计
- 代码注释完善
- 类型安全

### 4. 构建优化
- 代码分割
- 资源压缩
- 生产环境移除 console
- Source map 支持

## 开发规范

### 目录结构规范

- `src/config/` - 配置模块，所有配置相关代码
- `src/api/` - API 模块，所有接口相关代码
- `src/utils/` - 工具函数，通用工具方法
- `src/components/` - 组件模块，Vue 组件

### 代码规范

1. 使用 ES6+ 语法
2. 统一使用配置模块访问环境变量
3. 使用统一的请求封装进行 API 调用
4. 使用工具函数进行本地存储操作
5. 添加必要的代码注释

## 浏览器兼容性

- Chrome (推荐)
- Firefox
- Edge
- Safari

需要支持 Fetch API 和 ReadableStream。

