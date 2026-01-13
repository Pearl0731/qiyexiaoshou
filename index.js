import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 登录页 (独立路由)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/LoginPage.vue'),
    },

    // 主布局 (包含侧边栏和顶部的页面)
    {
      path: '/',
      component: () => import('@/views/layout/LayoutContainer.vue'),
      redirect: '/dashboard', // 默认跳到看板
      children: [
        {
          path: '/dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard/DashboardView.vue'),
          meta: { title: '数据看板' },
        },
        {
          path: '/product',
          name: 'product',
          component: () => import('@/views/product/ProductList.vue'),
          meta: { title: '商品管理' },
        },
        {
          path: '/cart',
          name: 'cart',
          component: () => import('@/views/cart/ShoppingCart.vue'),
          meta: { title: '购物车' },
        },
        {
          path: '/order',
          name: 'order',
          component: () => import('@/views/order/OrderList.vue'),
          meta: { title: '订单列表' },
        },
        {
          path: '/order/create',
          name: 'order-create',
          component: () => import('@/views/order/OrderCreate.vue'),
          meta: { title: '填写订单' },
        },
        {
          path: '/refund',
          name: 'refund',
          component: () => import('@/views/refund/RefundList.vue'),
          meta: { title: '退款处理' },
        },

        {
          path: '/customer',
          name: 'customer',
          component: () => import('@/views/customer/CustomerList.vue'),
          meta: { title: '客户管理' },
        },
      ],
    },
  ],
})

// 路由守卫：没有登录时强制跳转到登录页
router.beforeEach((to) => {
  const userStore = useUserStore()
  // 如果没有 token 且 访问的不是登录页，则跳转到登录
  if (!userStore.token && to.path !== '/login') {
    return '/login'
  }
})

export default router
