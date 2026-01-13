import request from '@/utils/request'

// 1. 获取列表
export const getProductListService = () => {
  return request.get('/product/list')
}

// 2. 保存或更新商品 (新增)
export const saveProductService = (data) => {
  return request.post('/product/save', data)
}

// 3. 删除商品 (新增)
export const deleteProductService = (id) => {
  return request.delete(`/product/delete/${id}`)
}
