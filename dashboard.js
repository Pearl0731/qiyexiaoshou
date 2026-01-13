import request from '@/utils/request'

// 1. 获取首页统计数据 (顶部卡片)
export const getDashboardStatsService = () => {
  return request.get('/api/dashboard/stats')
}

// 2. 获取销售趋势 (折线图)
export const getSalesTrendService = () => {
  return request.get('/api/dashboard/sales-trend')
}

// 3. 获取热销商品 (饼图)
export const getHotProductsService = () => {
  return request.get('/api/dashboard/hot-products')
}
