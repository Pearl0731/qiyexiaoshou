<template>
  <div class="refund-page">
    <div class="search-box">
      <el-select
        v-model="statusFilter"
        placeholder="状态筛选"
        style="width: 150px; margin-right: 10px"
        @change="loadData"
      >
        <el-option label="全部" :value="null" />
        <el-option label="申请中" :value="0" />
        <el-option label="已同意" :value="1" />
        <el-option label="已拒绝" :value="2" />
      </el-select>
      <el-button type="primary" @click="loadData">刷新查询</el-button>
    </div>

    <el-tabs v-model="activeTab" style="margin-top: 10px" @tab-change="handleTabChange">
      <el-tab-pane label="待处理申请" name="applying">
        <el-table :data="tableData" border v-loading="loading">
          <el-table-column prop="refundNo" label="退款单号" width="180" />
          <el-table-column prop="orderId" label="关联订单号" width="180" />
          <el-table-column prop="refundAmount" label="退款金额">
            <template #default="scope">
              <span style="color: red">¥ {{ scope.row.refundAmount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="refundReason" label="退款原因" />
          <el-table-column prop="applicantId" label="申请人ID" width="100" />
          <el-table-column prop="applyTime" label="申请时间" width="180">
            <template #default="scope">{{ formatDate(scope.row.applyTime) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="180" align="center">
            <template #default="scope">
              <el-button size="small" type="success" @click="openProcessDialog(scope.row, 1)"
                >同意</el-button
              >
              <el-button size="small" type="danger" @click="openProcessDialog(scope.row, 2)"
                >拒绝</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="处理记录" name="history">
        <el-table :data="tableData" border v-loading="loading">
          <el-table-column prop="refundNo" label="退款单号" width="180" />
          <el-table-column prop="orderId" label="关联订单号" width="180" />
          <el-table-column prop="refundAmount" label="退款金额" />
          <el-table-column prop="status" label="处理结果" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.status === 1" type="success">已同意</el-tag>
              <el-tag v-else-if="scope.row.status === 2" type="danger">已拒绝</el-tag>
              <el-tag v-else type="info">其他</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="processTime" label="处理时间" width="180">
            <template #default="scope">{{ formatDate(scope.row.processTime) }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="处理备注" />
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="dialogVisible" title="退款处理" width="400px">
      <el-form>
        <el-form-item label="处理意见">
          <el-input
            v-model="processForm.remark"
            type="textarea"
            placeholder="请输入备注，如：商品已寄回"
          />
        </el-form-item>
      </el-form>
      <div style="text-align: right; margin-top: 20px">
        <p
          v-if="processForm.status === 1"
          style="color: #67c23a; float: left; margin: 0; line-height: 32px"
        >
          即将执行：同意退款
        </p>
        <p
          v-if="processForm.status === 2"
          style="color: #f56c6c; float: left; margin: 0; line-height: 32px"
        >
          即将执行：拒绝退款
        </p>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitProcess">确认提交</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getRefundListService, processRefundService } from '@/api/refund'

const activeTab = ref('applying')
const loading = ref(false)
const tableData = ref([])
const statusFilter = ref(null)

const dialogVisible = ref(false)
const processForm = reactive({
  id: null,
  status: 1, // 1同意 2拒绝
  remark: '',
})

// 格式化时间
const formatDate = (timeStr) => {
  if (!timeStr) return '-'
  return new Date(timeStr).toLocaleString()
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    let status = statusFilter.value
    // 如果没有选筛选器，根据 Tab 自动决定
    if (status === null) {
      status = activeTab.value === 'applying' ? 0 : null // 0是申请中，null是查全部
    }

    // 如果切到了历史记录，但筛选器还是"申请中"，强制改为查全部，体验更好
    if (activeTab.value === 'history' && status === 0) {
      status = null
    }

    const res = await getRefundListService({
      page: 1,
      size: 100, // 简化分页，直接查100条
      status: status,
    })

    // 前端简单过滤一下 Tab
    if (activeTab.value === 'applying') {
      tableData.value = res.filter((item) => item.status === 0)
    } else {
      tableData.value = res.filter((item) => item.status !== 0)
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('加载退款列表失败')
  } finally {
    loading.value = false
  }
}

// 切换 Tab 时触发
const handleTabChange = () => {
  loadData()
}

// 打开处理弹窗
const openProcessDialog = (row, status) => {
  processForm.id = row.id
  processForm.status = status
  processForm.remark = status === 1 ? '同意退款' : '拒绝退款'
  dialogVisible.value = true
}

// 提交处理
const submitProcess = async () => {
  try {
    await processRefundService(processForm)
    ElMessage.success('操作成功')
    dialogVisible.value = false
    loadData() // 刷新列表
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.refund-page {
  padding: 20px;
  background: white;
  border-radius: 8px;
}
.search-box {
  margin-bottom: 10px;
}
</style>
