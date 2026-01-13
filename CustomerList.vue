<template>
  <div class="customer-page">
    <div class="header-box">
      <div class="search">
        <el-input
          v-model="keyword"
          placeholder="搜索客户名称..."
          style="width: 250px; margin-right: 10px"
          clearable
          @clear="loadData"
        />
        <el-button type="primary" @click="loadData">搜索</el-button>
      </div>
      <el-button type="success" @click="openDialog()">+ 新增客户</el-button>
    </div>

    <el-table :data="tableData" border style="margin-top: 20px" v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="name" label="客户名称" min-width="150" />
      <el-table-column prop="contactPerson" label="联系人" width="120" />
      <el-table-column prop="phone" label="联系电话" width="130" />
      <el-table-column prop="level" label="等级" width="100" align="center">
        <template #default="scope">
          <el-rate v-model="scope.row.level" disabled text-color="#ff9900" />
        </template>
      </el-table-column>
      <el-table-column prop="address" label="地址" min-width="200" />
      <el-table-column label="操作" width="180" align="center">
        <template #default="scope">
          <el-button type="primary" size="small" @click="openDialog(scope.row)">编辑</el-button>
          <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑客户' : '新增客户'" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="客户名称">
          <el-input v-model="form.name" placeholder="请输入公司名" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="form.contactPerson" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.phone" placeholder="请输入电话" />
        </el-form-item>
        <el-form-item label="客户等级">
          <el-rate v-model="form.level" />
        </el-form-item>
        <el-form-item label="详细地址">
          <el-input v-model="form.address" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getCustomerListService, saveCustomerService, deleteCustomerService } from '@/api/customer'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const tableData = ref([])
const keyword = ref('')
const dialogVisible = ref(false)

const form = reactive({
  id: null,
  name: '',
  contactPerson: '',
  phone: '',
  level: 1,
  address: '',
})

// 加载列表
const loadData = async () => {
  loading.value = true
  try {
    const res = await getCustomerListService(keyword.value)
    tableData.value = res || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 打开弹窗
const openDialog = (row = null) => {
  if (row) {
    Object.assign(form, row) // 编辑模式
  } else {
    // 新增模式：重置表单
    form.id = null
    form.name = ''
    form.contactPerson = ''
    form.phone = ''
    form.level = 1
    form.address = ''
  }
  dialogVisible.value = true
}

// 提交保存
const submitForm = async () => {
  if (!form.name) return ElMessage.warning('请输入客户名称')
  try {
    await saveCustomerService(form)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadData()
  } catch (e) {
    console.error(e)
  }
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该客户吗？', '警告', { type: 'warning' })
    .then(async () => {
      await deleteCustomerService(row.id)
      ElMessage.success('删除成功')
      loadData()
    })
    .catch(() => {})
}

onMounted(() => loadData())
</script>

<style scoped>
.customer-page {
  padding: 20px;
  background: white;
  border-radius: 8px;
}
.header-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.search {
  display: flex;
  align-items: center;
}
</style>
