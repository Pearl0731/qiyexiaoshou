<template>
  <div class="create-order-page">
    <el-page-header @back="goBack" content="填写并核对订单信息" style="margin-bottom: 20px" />

    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <span>📍 收货人信息</span>
          <el-select
            v-model="currentCustomerId"
            placeholder="快速选择现有客户..."
            filterable
            clearable
            style="width: 200px"
            @change="handleCustomerChange"
          >
            <el-option
              v-for="item in customerList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <span style="float: left">{{ item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{
                item.contactPerson
              }}</span>
            </el-option>
          </el-select>
        </div>
      </template>

      <el-form label-width="100px" style="margin-top: 20px">
        <el-form-item label="收货地址">
          <el-input v-model="orderForm.address" placeholder="选择客户后自动回填，也可手动修改" />
        </el-form-item>
        <el-form-item label="订单备注">
          <el-input v-model="orderForm.remark" placeholder="选填：如需发票请填写抬头" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="section-card">
      <template #header><span>💳 支付方式</span></template>
      <el-radio-group v-model="orderForm.paymentMethod">
        <el-radio border :label="1">微信支付</el-radio>
        <el-radio border :label="2">支付宝</el-radio>
      </el-radio-group>
    </el-card>

    <el-card class="section-card">
      <template #header><span>📦 商品清单</span></template>
      <el-table :data="cartList" border>
        <el-table-column prop="productName" label="商品名称" />
        <el-table-column label="单价" width="120">
          <template #default="scope">¥ {{ scope.row.price }}</template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="120" />
        <el-table-column label="小计" width="120">
          <template #default="scope">
            <span style="color: red"
              >¥ {{ (scope.row.price * scope.row.quantity).toFixed(2) }}</span
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <div class="footer-bar">
      <div class="price-info">
        共 <span style="color: red">{{ totalCount }}</span> 件商品， 应付总额：
        <span class="total-price">¥ {{ totalPrice }}</span>
      </div>
      <el-button type="danger" size="large" :loading="submitting" @click="handleSubmitOrder">
        立即提交订单
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCartListService, clearCartService } from '@/api/cart'
import { createOrderService } from '@/api/order'
// 【关键新增】引入客户接口
import { getCustomerListService } from '@/api/customer'

const router = useRouter()
const cartList = ref([])
const submitting = ref(false)

// 客户相关状态
const customerList = ref([])
const currentCustomerId = ref(null)

const orderForm = reactive({
  address: '', // 默认为空，等待选择客户
  paymentMethod: 1,
  remark: '',
})

// 加载购物车数据
const loadCartData = async () => {
  try {
    const res = await getCartListService()
    cartList.value = res || []
    if (cartList.value.length === 0) {
      ElMessage.warning('购物车为空，请先选购商品')
      router.push('/cart')
    }
  } catch (error) {
    console.error(error)
  }
}

// 【关键新增】加载客户列表
const loadCustomerData = async () => {
  try {
    // 获取所有客户（不传参数即查所有）
    const res = await getCustomerListService()
    customerList.value = res || []
  } catch (error) {
    console.error('加载客户列表失败', error)
  }
}

// 【关键新增】选择客户后的回调：自动填充地址和备注
const handleCustomerChange = (val) => {
  // 1. 在列表中找到选中的那个客户对象
  const target = customerList.value.find((c) => c.id === val)

  if (target) {
    // 2. 自动填充地址
    orderForm.address = target.address || '该客户暂无地址信息'

    // 3. 自动在备注里加上联系人信息，方便发货时查看
    // 格式：[客户名] 联系人:张三 电话:138xxxx
    orderForm.remark = `[${target.name}] 联系人:${target.contactPerson || '-'} 电话:${target.phone || '-'}`

    ElMessage.success(`已自动填充 ${target.name} 的收货信息`)
  } else {
    // 如果清空了选择
    orderForm.address = ''
    orderForm.remark = ''
  }
}

onMounted(() => {
  loadCartData()
  loadCustomerData() // 页面一加载就去取客户数据
})

const totalPrice = computed(() => {
  return cartList.value
    .reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0)
    .toFixed(2)
})

const totalCount = computed(() => {
  return cartList.value.reduce((sum, item) => sum + (item.quantity || 0), 0)
})

const goBack = () => router.back()

const handleSubmitOrder = async () => {
  if (!orderForm.address) return ElMessage.warning('请填写收货地址')

  submitting.value = true
  try {
    const requestData = {
      address: orderForm.address,
      paymentMethod: orderForm.paymentMethod,
      remark: orderForm.remark,
      items: cartList.value.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    }
    await createOrderService(requestData)

    ElMessage.success('订单创建成功！')

    try {
      await clearCartService()
    } catch (e) {
      console.warn('购物车自动清空失败，但不影响下单:', e)
    }

    router.replace('/order')
  } catch (error) {
    console.error(error)
    ElMessage.error('下单失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.create-order-page {
  padding: 20px;
  padding-bottom: 80px;
}
.section-card {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.footer-bar {
  position: fixed;
  bottom: 0;
  right: 0;
  left: 200px; /* 这里的 left 要配合侧边栏宽度，如果你改了布局可能需要调整 */
  background: white;
  padding: 15px 30px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  z-index: 100;
}
.total-price {
  color: #f56c6c;
  font-size: 24px;
  font-weight: bold;
}
</style>
