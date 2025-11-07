@echo off
chcp 65001 >nul
echo ========================================
echo Spring AI Frontend 构建脚本
echo ========================================
echo.

echo [1/3] 检查 Node.js 环境...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)
echo Node.js 环境检查通过
echo.

echo [2/3] 安装依赖（如果需要）...
if not exist node_modules (
    echo 正在安装依赖...
    call npm install
    if %errorlevel% neq 0 (
        echo 错误: 依赖安装失败
        pause
        exit /b 1
    )
) else (
    echo 依赖已存在，跳过安装
)
echo.

echo [3/3] 构建生产版本...
call npm run build
if %errorlevel% neq 0 (
    echo 错误: 构建失败
    pause
    exit /b 1
)
echo.

echo ========================================
echo 构建完成！
echo ========================================
echo.
echo 构建产物位于: dist 目录
echo.
echo 下一步：
echo 1. 检查 .env.production 中的 API 地址是否正确
echo 2. 将 dist 目录内容部署到服务器
echo 3. 参考 DEPLOY.md 进行服务器配置
echo.
pause

