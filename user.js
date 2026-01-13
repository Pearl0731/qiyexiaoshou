import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 1. 定义数据
  // 从浏览器缓存中读取 token，如果没有就是空字符串
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref({})

  // 2. 定义动作 (修改数据的方法)
  const setToken = (newToken) => {
    token.value = newToken
    // 把 token 存入浏览器缓存，这样刷新页面也不会丢
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
  }

  // 退出登录时调用，清空所有数据
  const logout = () => {
    token.value = ''
    userInfo.value = {}
    localStorage.removeItem('token')
  }

  const removeToken = () => {
    token.value = ''
    localStorage.removeItem('token')
  }

  return { token, userInfo, setToken, setUserInfo, logout, removeToken }
})
