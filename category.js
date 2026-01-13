import request from '@/utils/request'

export const getCategoryListService = () => {
  return request.get('/api/categories/list')
}

export const getCategoryOptionsService = () => {
  return request.get('/api/categories/options')
}
