import request from '@/utils/request'

// 获取列表
export const getCustomerListService = (keyword) => {
  return request.get('/api/customer/list', { params: { keyword } })
}

// 保存 (新增/修改)
export const saveCustomerService = (data) => {
  return request.post('/api/customer/save', data)
}

// 删除
export const deleteCustomerService = (id) => {
  return request.delete(`/api/customer/delete/${id}`)
}
