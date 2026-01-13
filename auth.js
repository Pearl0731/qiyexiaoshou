import request from '@/utils/request'

// 1. 登录接口 (名字必须叫 userLoginService)
export const userLoginService = (data) => {
  return request.post('/user/login', data)
}

// 2. 注册接口
export const userRegisterService = (data) => {
  return request.post('/user/register', data)
}

// 3. 获取用户信息接口
export const getUserInfoService = () => {
  return request.get('/user/info')
}
