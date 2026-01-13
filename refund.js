import request from '@/utils/request'

// 1. 获取退款列表 (管理员)
export const getRefundListService = (params) => {
  return request.get('/api/refund/list', { params })
}

// 2. 处理退款 (同意/拒绝)
export const processRefundService = (data) => {
  return request.post('/api/refund/process', data)
}

// 3. 申请退款 (用户)
export const applyRefundService = (data) => {
  return request.post('/api/refund/apply', data)
}
