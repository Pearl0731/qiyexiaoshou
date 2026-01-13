import request from '@/utils/request'

// 创建订单
export const createOrderService = (data) => {
  return request.post('/order/create', data)
}

// 获取订单详情
export const getOrderDetailService = (orderId) => {
  return request.get(`/order/detail/${orderId}`)
}

// 取消订单
export const cancelOrderService = (data) => {
  // data 格式: { id: "order_id" }
  return request.post('/order/cancel', data)
}

// === 【新增】获取订单列表 ===
export const getOrderListService = () => {
  return request.get('/order/list')
}
