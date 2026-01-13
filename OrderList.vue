<template>
  <div class="order-list-page">
    <div class="filter-box">
      <h3>我的订单</h3>
      <el-button type="primary" @click="loadData">刷新列表</el-button>
    </div>

    <el-table :data="orderData" border style="width: 100%; margin-top: 20px" v-loading="loading">
      <el-table-column prop="id" label="订单编号" width="200" />

      <el-table-column prop="createTime" label="下单时间" width="180">
        <template #default="scope">
          {{ formatTime(scope.row.createTime) }}
        </template>
      </el-table-column>

      <el-table-column prop="deliveryAddress" label="收货地址" min-width="200" />

      <el-table-column prop="payAmount" label="实付金额" width="120">
        <template #default="scope">
          <strong style="color: red">¥ {{ scope.row.payAmount }}</strong>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="220" align="center">
        <template #default="scope">
          <template v-if="scope.row.status === 0">
            <el-button type="success" size="small" @click="handlePay(scope.row)">去支付</el-button>
            <el-button type="danger" link size="small" @click="handleCancel(scope.row)"
              >取消</el-button
            >
          </template>

          <template v-if="[1, 2, 3].includes(scope.row.status)">
            <el-button type="warning" plain size="small" @click="openRefundDialog(scope.row)"
              >申请退款</el-button
            >
          </template>

          <el-button v-if="scope.row.status === 4" type="info" link size="small" disabled
            >已取消</el-button
          >
          <el-button v-if="scope.row.status === 5" type="info" link size="small" disabled
            >已退款</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="refundDialogVisible" title="申请退款" width="400px">
      <el-form :model="refundForm">
        <el-form-item label="退款金额">
          <el-input disabled :value="currentOrder?.payAmount" />
        </el-form-item>
        <el-form-item label="退款原因">
          <el-input
            v-model="refundForm.refundReason"
            type="textarea"
            placeholder="请输入退款原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRefund">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getOrderListService, cancelOrderService } from '@/api/order'
import { applyRefundService } from '@/api/refund'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request' // 【修复点】现在我们会真正使用这个变量

const orderData = ref([])
const loading = ref(false)

// 退款相关数据
const refundDialogVisible = ref(false)
const currentOrder = ref(null)
const refundForm = reactive({
  refundReason: '',
})

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await getOrderListService()
    orderData.value = res || []
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => loadData())

// 【修复点】模拟支付 - 真正调用后端接口
const handlePay = async (row) => {
  ElMessageBox.confirm(`确认支付 ¥${row.payAmount} 吗？`, '在线支付', {
    confirmButtonText: '确认支付',
    type: 'success',
  }).then(async () => {
    try {
      // 调用我们在 OrderController 新写的 /pay 接口
      await request.post('/order/pay', { id: row.id })

      ElMessage.success('支付成功！')
      loadData() // 刷新列表，状态会变为“已支付”
    } catch (e) {
      console.error(e)
    }
  })
}

// 取消订单
const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消这个订单吗？', '提示', { type: 'warning' })
    .then(async () => {
      await cancelOrderService({ id: row.id })
      ElMessage.success('订单已取消')
      loadData()
    })
    .catch(() => {})
}

// 打开退款弹窗
const openRefundDialog = (row) => {
  currentOrder.value = row
  refundForm.refundReason = ''
  refundDialogVisible.value = true
}

// 提交退款
const submitRefund = async () => {
  if (!refundForm.refundReason) return ElMessage.warning('请填写原因')

  try {
    await applyRefundService({
      orderId: currentOrder.value.id,
      refundAmount: currentOrder.value.payAmount,
      refundReason: refundForm.refundReason,
    })
    ElMessage.success('退款申请已提交，请去“退款处理”页面查看')
    refundDialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const getStatusText = (status) => {
  const map = { 0: '待付款', 1: '已支付', 2: '已发货', 3: '已完成', 4: '已取消', 5: '已退款' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  if (status === 1 || status === 2 || status === 3) return 'success'
  if (status === 0) return 'danger'
  return 'info'
}

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  return new Date(timeStr).toLocaleString()
}
</script>

<style scoped>
.order-list-page {
  background: white;
  padding: 20px;
  border-radius: 8px;
}
.filter-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
