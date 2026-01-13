<template>
  <div class="cart-page">
    <el-card>
      <template v-slot:header>
        <div class="clearfix">
          <span>我的购物车</span>
          <el-button style="float: right; padding: 3px 0" link type="primary" @click="loadData">
            刷新
          </el-button>
        </div>
      </template>

      <el-table :data="cartList" style="width: 100%" v-loading="loading" border stripe>
        <el-table-column prop="productName" label="商品名称" min-width="150">
          <template #default="scope">
            <span style="font-weight: bold">{{ scope.row.productName }}</span>
          </template>
        </el-table-column>

        <el-table-column label="单价" width="120">
          <template #default="scope"> ¥ {{ scope.row.price }} </template>
        </el-table-column>

        <el-table-column label="数量" width="180">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.quantity"
              :min="1"
              :max="scope.row.stock || 100"
              size="small"
              @change="(val) => handleCountChange(scope.row, val)"
            />
            <div style="font-size: 12px; color: #909399; margin-top: 5px">
              库存: {{ scope.row.stock || '充足' }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="小计" width="120">
          <template #default="scope">
            <span style="color: red; font-weight: bold">
              ¥ {{ (scope.row.price * scope.row.quantity).toFixed(2) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button type="danger" link @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="footer-bar">
        <div class="total-price">
          总计：<span style="color: red; font-size: 24px">¥ {{ totalPrice }}</span>
        </div>
        <el-button type="primary" size="large" @click="handleCheckout">去结算</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router' // 1. 引入路由
// 引入 API (注意这里用 deleteCartService)
import { getCartListService, updateCartService, deleteCartService } from '@/api/cart'

const router = useRouter() // 2. 获取路由实例
const loading = ref(false)
const cartList = ref([])

// 1. 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await getCartListService()
    cartList.value = Array.isArray(res) ? res : []
  } catch (error) {
    console.error(error)
    ElMessage.error('购物车数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => loadData())

// 2. 计算总价
const totalPrice = computed(() => {
  if (!cartList.value || cartList.value.length === 0) return '0.00'
  return cartList.value
    .reduce((sum, item) => {
      const price = item.price || 0
      const qty = item.quantity || 0
      return sum + price * qty
    }, 0)
    .toFixed(2)
})

// 3. 修改数量
const handleCountChange = async (row, val) => {
  try {
    await updateCartService({ id: row.id, quantity: val })
  } catch (error) {
    console.error(error)
    ElMessage.error('更新失败')
    loadData()
  }
}

// 4. 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要移除 ${row.productName} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        await deleteCartService(row.id)
        ElMessage.success('删除成功')
        loadData()
      } catch (error) {
        console.error(error)
      }
    })
    .catch(() => {})
}

// 5. 【关键修复】结算跳转
const handleCheckout = () => {
  if (cartList.value.length === 0) {
    return ElMessage.warning('购物车空空如也，快去选购吧！')
  }
  // 跳转到创建订单页面
  router.push('/order/create')
}
</script>

<style scoped>
.cart-page {
  padding: 20px;
}
.footer-bar {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}
.clearfix:before,
.clearfix:after {
  display: table;
  content: '';
}
.clearfix:after {
  clear: both;
}
</style>
