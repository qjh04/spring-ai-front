import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * Vite配置
 * 根据环境变量动态配置
 */
export default defineConfig(({ mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '')
  
  // 是否为开发环境
  const isDev = mode === 'development'
  
  // 开发环境代理配置（本地调试时使用）
  const proxyConfig = isDev ? {
    '/ai': {
      target: env.VITE_API_BASE_URL || 'http://localhost:8099',
      changeOrigin: true,
      rewrite: (path) => path,
      configure: (proxy, _options) => {
        proxy.on('error', (err, _req, _res) => {
          console.log('代理错误', err)
        })
        proxy.on('proxyReq', (proxyReq, req, _res) => {
          console.log('代理请求:', req.method, req.url)
        })
      }
    }
  } : {}

  return {
    plugins: [vue()],
    
    // 开发服务器配置
    server: {
      port: 3001,
      host: true,
      open: false,
      proxy: proxyConfig
    },
    
    // 构建配置
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: isDev,
      minify: !isDev ? 'terser' : false,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // 代码分割配置
          manualChunks: {
            'vue-vendor': ['vue'],
            'utils-vendor': ['axios']
          },
          // 资源文件命名
          assetFileNames: 'assets/[name].[hash].[ext]',
          chunkFileNames: 'assets/[name].[hash].js',
          entryFileNames: 'assets/[name].[hash].js'
        }
      },
      // 生产环境移除console
      terserOptions: !isDev ? {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      } : {}
    },
    
    // 环境变量配置
    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION || '1.0.0'),
      __APP_ENV__: JSON.stringify(env.VITE_APP_ENV || 'development')
    }
  }
})

