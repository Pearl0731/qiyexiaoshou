<template>
  <el-container class="layout-container">
    <el-aside width="200px" class="aside-light">
      <div class="el-aside__logo">
        <span class="logo-text">企业销售管理</span>
      </div>

      <el-menu
        active-text-color="#409EFF"
        background-color="#ffffff"
        class="el-menu-vertical-demo"
        default-active="/dashboard"
        text-color="#303133"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataLine /></el-icon>
          <span>数据看板</span>
        </el-menu-item>

        <el-menu-item index="/product">
          <el-icon><Goods /></el-icon>
          <span>商品管理</span>
        </el-menu-item>

        <el-menu-item index="/cart">
          <el-icon><ShoppingCart /></el-icon>
          <span>购物车</span>
        </el-menu-item>

        <el-menu-item index="/order">
          <el-icon><List /></el-icon>
          <span>我的订单</span>
        </el-menu-item>

        <el-menu-item index="/refund">
          <el-icon><RefreshLeft /></el-icon>
          <span>退款处理</span>
        </el-menu-item>

        <el-menu-item index="/customer">
          <el-icon><UserFilled /></el-icon>
          <span>客户管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header>
        <div class="header-left">
          当前用户：<strong>{{ userStore.userInfo.username || 'Admin' }}</strong>
        </div>
        <div class="header-right">
          <el-button type="info" link @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>

      <el-main>
        <router-view></router-view>
      </el-main>

      <el-footer> 企业销售管理系统 ©2026 Created by Group A </el-footer>
    </el-container>
  </el-container>
</template>

<script setup>
import {
  DataLine,
  Goods,
  ShoppingCart,
  List,
  UserFilled,
  RefreshLeft,
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const router = useRouter()

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '退出',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      userStore.removeToken()
      userStore.removeUserInfo()
      router.push('/login')
      ElMessage.success('退出成功')
    })
    .catch(() => {})
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

/* 侧边栏浅色样式 */
.aside-light {
  background-color: #ffffff;
  border-right: 1px solid #e6e6e6; /* 增加一条右边框 */
}

.el-aside__logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #f0f0f0;
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #409eff; /* Logo文字用主题色 */
}

.el-menu {
  border-right: none;
}

/* 菜单项悬停和选中样式优化 */
.el-menu-item:hover {
  background-color: #ecf5ff !important; /* 浅蓝背景 */
}
.el-menu-item.is-active {
  background-color: #ecf5ff !important;
  border-right: 3px solid #409eff; /* 选中时右侧加个蓝条 */
}

.el-header {
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #dcdfe6;
}

.el-footer {
  text-align: center;
  line-height: 60px;
  color: #999;
  font-size: 12px;
}

.el-main {
  background-color: #f5f7fa; /* 主体背景稍微灰一点，突出内容 */
  padding: 20px;
}
</style>
