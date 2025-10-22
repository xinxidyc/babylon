import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true
      }
    }
  },
  server: {
    port: 5173, // 开发服务器端口
    proxy: {
      // 代理所有 /api 开头的请求
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false, // 如果是https接口，需要配置这个参数
        // rewrite: (path) => path.replace(/^\/api/, '') // 去掉 /api 前缀
      },
    }
  }
})
