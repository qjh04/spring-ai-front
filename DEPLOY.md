# 前端项目部署指南

## 一、构建生产版本

### 1. 配置后端 API 地址

在打包前，需要根据实际部署的后端地址修改环境变量配置：

**方式一：修改 `.env.production` 文件**

```bash
# 编辑 .env.production 文件
VITE_API_BASE_URL=http://your-backend-server:8099/ai/chat
```

**方式二：在构建时指定环境变量**

```bash
# Windows PowerShell
$env:VITE_API_BASE_URL="http://your-backend-server:8099/ai/chat"; npm run build

# Linux/Mac
VITE_API_BASE_URL=http://your-backend-server:8099/ai/chat npm run build
```

### 2. 安装依赖（如果还没有安装）

```bash
cd D:\sourcecode\CODE_VUE\spring-ai-front
npm install
```

### 3. 构建生产版本

```bash
npm run build
```

构建完成后，会在项目根目录生成 `dist` 文件夹，包含所有需要部署的静态文件。

## 二、部署方式

### 方式一：使用 Nginx 部署（推荐）

#### 1. 安装 Nginx

根据服务器操作系统安装 Nginx：
- Ubuntu/Debian: `sudo apt-get install nginx`
- CentOS/RHEL: `sudo yum install nginx`
- Windows: 下载 Nginx for Windows

#### 2. 配置 Nginx

编辑 Nginx 配置文件（通常在 `/etc/nginx/nginx.conf` 或 `/etc/nginx/sites-available/default`）：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或 IP
    
    # 前端静态文件目录
    root /var/www/spring-ai-front/dist;
    index index.html;
    
    # 前端路由支持（Vue Router 的 history 模式）
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API 代理（如果前后端在同一服务器）
    location /ai/ {
        proxy_pass http://localhost:8099;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # SSE 流式响应支持
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 86400;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 3. 部署文件

```bash
# 将 dist 目录内容复制到服务器
scp -r dist/* user@your-server:/var/www/spring-ai-front/dist/

# 或者使用 rsync
rsync -avz dist/ user@your-server:/var/www/spring-ai-front/dist/
```

#### 4. 重启 Nginx

```bash
sudo nginx -t  # 测试配置
sudo systemctl restart nginx  # 重启 Nginx
```

### 方式二：使用 Apache 部署

#### 1. 安装 Apache

```bash
# Ubuntu/Debian
sudo apt-get install apache2

# CentOS/RHEL
sudo yum install httpd
```

#### 2. 配置 Apache

编辑 Apache 配置文件（通常在 `/etc/apache2/sites-available/000-default.conf`）：

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/spring-ai-front/dist
    
    <Directory /var/www/spring-ai-front/dist>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
        
        # Vue Router 支持
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
    
    # API 代理
    ProxyPreserveHost On
    ProxyPass /ai/ http://localhost:8099/ai/
    ProxyPassReverse /ai/ http://localhost:8099/ai/
</VirtualHost>
```

#### 3. 启用必要的模块

```bash
sudo a2enmod rewrite
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo systemctl restart apache2
```

### 方式三：使用 Node.js 服务器部署

#### 1. 安装 serve（简单的静态文件服务器）

```bash
npm install -g serve
```

#### 2. 启动服务器

```bash
cd dist
serve -s . -l 3000
```

#### 3. 使用 PM2 管理进程（推荐生产环境）

```bash
# 安装 PM2
npm install -g pm2

# 启动服务
pm2 serve dist 3000 --spa --name spring-ai-front

# 设置开机自启
pm2 startup
pm2 save
```

### 方式四：使用 Docker 部署

#### 1. 创建 Dockerfile

在项目根目录创建 `Dockerfile`：

```dockerfile
# 构建阶段
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 运行阶段
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 2. 创建 nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /ai/ {
        proxy_pass http://backend:8099;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_buffering off;
        proxy_cache off;
    }
}
```

#### 3. 构建和运行

```bash
# 构建镜像
docker build -t spring-ai-front .

# 运行容器
docker run -d -p 80:80 --name spring-ai-front spring-ai-front
```

## 三、环境变量配置

### 开发环境

修改 `.env.development` 文件：

```bash
VITE_API_BASE_URL=http://localhost:8099/ai/chat
```

### 生产环境

修改 `.env.production` 文件：

```bash
VITE_API_BASE_URL=http://your-backend-server:8099/ai/chat
```

或者在构建时指定：

```bash
VITE_API_BASE_URL=http://your-backend-server:8099/ai/chat npm run build
```

## 四、常见问题

### 1. 跨域问题

如果前后端不在同一服务器，需要确保后端已配置 CORS。或者使用 Nginx/Apache 反向代理。

### 2. 路由刷新 404

确保 Web 服务器配置了 `try_files` 或 `RewriteRule`，将所有请求重定向到 `index.html`。

### 3. API 请求失败

- 检查 `.env.production` 中的 API 地址是否正确
- 检查后端服务是否正常运行
- 检查防火墙和网络配置

### 4. 静态资源加载失败

- 检查 `vite.config.js` 中的 `base` 配置
- 确保静态资源路径正确

## 五、构建优化

### 1. 代码压缩

Vite 默认会压缩代码，可以通过配置进一步优化：

```javascript
// vite.config.js
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 移除 console
        drop_debugger: true, // 移除 debugger
      },
    },
  },
})
```

### 2. 代码分割

Vite 默认会进行代码分割，可以通过配置优化：

```javascript
// vite.config.js
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue'],
        },
      },
    },
  },
})
```

## 六、部署检查清单

- [ ] 修改 `.env.production` 中的 API 地址
- [ ] 运行 `npm run build` 构建生产版本
- [ ] 检查 `dist` 目录是否生成
- [ ] 将 `dist` 目录部署到服务器
- [ ] 配置 Web 服务器（Nginx/Apache）
- [ ] 配置 API 代理（如果需要）
- [ ] 测试前端页面是否正常访问
- [ ] 测试 API 请求是否正常
- [ ] 测试流式响应是否正常
- [ ] 配置 HTTPS（生产环境推荐）
- [ ] 配置域名和 DNS

## 七、快速部署脚本

### Windows

创建 `deploy.bat`：

```batch
@echo off
echo 开始构建生产版本...
call npm run build
echo 构建完成！
echo 请将 dist 目录内容部署到服务器
pause
```

### Linux/Mac

创建 `deploy.sh`：

```bash
#!/bin/bash
echo "开始构建生产版本..."
npm run build
echo "构建完成！"
echo "请将 dist 目录内容部署到服务器"
```

## 八、HTTPS 配置（生产环境推荐）

### 使用 Let's Encrypt 免费证书

```bash
# 安装 certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

Nginx 配置会自动更新为 HTTPS。

