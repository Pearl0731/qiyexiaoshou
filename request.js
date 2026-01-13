import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router' // 引入路由，用于出错时跳转

const service = axios.create({
  // 【关键修复】直接写死后端地址，不要用环境变量了
  baseURL: 'http://127.0.0.1:8080',
  timeout: 10000,
})

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    // 如果有 Token，就带上
    if (userStore.token) {
      config.headers.Authorization = userStore.token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    const res = response.data
    // 后端约定：code 200 代表成功
    if (res.code === 200) {
      return res.data
    } else {
      // 业务逻辑错误（比如密码不对）
      ElMessage.error(res.msg || '操作失败')
      return Promise.reject(new Error(res.msg || 'Error'))
    }
  },
  (error) => {
    // 【关键】这里处理 Network Error
    if (error.message === 'Network Error') {
      ElMessage.error('无法连接到服务器，请检查后端是否启动！')
    } else if (error.response && error.response.status === 401) {
      ElMessage.error('登录已过期，请重新登录')
      const userStore = useUserStore()
      userStore.logout()
      router.push('/login')
    } else {
      ElMessage.error(error.message || '请求失败')
    }
    return Promise.reject(error)
  },
)

export default service
