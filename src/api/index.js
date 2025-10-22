import axios from 'axios'
import router from '../router'
import VueCookies from "vue-cookies";

// 创建axios实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

const getCookie = (name) => {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  return parts.length === 2 ? parts.pop()?.split(';').shift() || null : null
}
// 请求拦截器
api.interceptors.request.use(
  config => {
    // 添加认证token
    const token = VueCookies.get('tgc')
    const username = VueCookies.get('username')
    if (token) {
      config.headers.tgc = token
      config.headers.username = encodeURIComponent(username)
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    // 检查响应中的code字段
    if (response.data && response.data.code === 405) {
      handleLogout()
      return Promise.reject(new Error('权限过期，请重新登录'))
    }
    return response.data;
  },
  error => {
    // 检查HTTP状态码405或响应数据中的code=405
    if (error.response && (error.response.status === 405 || 
        (error.response.data && error.response.data.code === 405))) {
      handleLogout()
      return Promise.reject(new Error('权限过期，请重新登录'))
    }
    return Promise.reject(error)
  }
)

// 处理登出逻辑
const handleLogout = async () => {
  try {
    // 调用logout接口
    // await api.post('/logout')
    router.push('/login')
  } catch (error) {
    console.error('登出接口调用失败:', error)
  } finally {
    VueCookies.remove('tgc')
    VueCookies.remove('username')
  }
}

export default api
