<template>
  <div class="product-list-page">
    <div class="search-box">
      <el-input
        v-model="searchText"
        placeholder="输入名称或编码..."
        style="width: 250px; margin-right: 10px"
        clearable
        @clear="loadData"
      >
        <template #prefix
          ><el-icon><Search /></el-icon
        ></template>
      </el-input>
      <el-button type="primary" :icon="Search" @click="loadData">搜索</el-button>
      <el-button type="success" :icon="Plus" @click="openDialog('add')">新增商品</el-button>
    </div>

    <el-table :data="filteredData" border style="width: 100%; margin-top: 20px" v-loading="loading">
      <el-table-column prop="code" label="商品编码" width="100" />
      <el-table-column prop="name" label="商品名称" min-width="150" />

      <el-table-column label="分类" width="120" align="center">
        <template #default="scope">
          <el-tag effect="plain" type="info">
            {{ scope.row.categoryName || '未分类' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="brand" label="品牌" width="100" />

      <el-table-column prop="salePrice" label="销售价" width="120">
        <template #default="scope">
          <span style="color: red; font-weight: bold">¥ {{ scope.row.salePrice }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="stock" label="库存" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.stock < 10 ? 'danger' : 'success'">{{ scope.row.stock }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="80">
        <template #default="scope">
          <el-tag effect="plain" :type="scope.row.status === 1 ? 'success' : 'info'">
            {{ scope.row.status === 1 ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="用户操作" width="140" align="center">
        <template #default="scope">
          <el-tooltip
            content="库存不足或未上架"
            :disabled="scope.row.status === 1 && scope.row.stock > 0"
            placement="top"
          >
            <span>
              <el-button
                type="warning"
                size="small"
                :icon="ShoppingCart"
                @click="handleAddCart(scope.row)"
                :disabled="scope.row.status !== 1 || scope.row.stock <= 0"
              >
                加入购物车
              </el-button>
            </span>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="管理员操作" width="230" align="center">
        <template #default="scope">
          <div class="action-buttons">
            <el-button
              size="small"
              type="primary"
              :icon="Edit"
              @click="openDialog('edit', scope.row)"
              >编辑</el-button
            >

            <el-button
              size="small"
              :type="scope.row.status === 1 ? 'info' : 'success'"
              @click="toggleStatus(scope.row)"
            >
              {{ scope.row.status === 1 ? '下架' : '上架' }}
            </el-button>

            <el-button size="small" type="danger" :icon="Delete" @click="handleDelete(scope.row)"
              >删除</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="formData" label-width="80px">
        <el-form-item label="商品编码">
          <el-input v-model="formData.code" placeholder="如：P001" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="formData.name" />
        </el-form-item>

        <el-form-item label="分类ID">
          <el-input-number v-model="formData.categoryId" :min="1" />
          <span style="font-size: 12px; color: #999; margin-left: 10px">(1:零食 2:数码 ...)</span>
        </el-form-item>

        <el-form-item label="品牌">
          <el-input v-model="formData.brand" />
        </el-form-item>
        <el-form-item label="销售价格">
          <el-input-number v-model="formData.salePrice" :precision="2" :min="0" />
        </el-form-item>
        <el-form-item label="采购价格">
          <el-input-number v-model="formData.purchasePrice" :precision="2" :min="0" />
        </el-form-item>
        <el-form-item label="初始库存">
          <el-input-number v-model="formData.stock" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProduct" :loading="submitting">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, Delete, ShoppingCart } from '@element-plus/icons-vue'
import { getProductListService, saveProductService, deleteProductService } from '@/api/product'
import { addToCartService } from '@/api/cart'

const searchText = ref('')
const tableData = ref([])
const loading = ref(false)
const submitting = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

const formData = reactive({
  id: null,
  code: '',
  name: '',
  categoryId: 1,
  brand: '',
  salePrice: 0,
  purchasePrice: 0,
  stock: 0,
  status: 1,
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getProductListService()
    tableData.value = res || []
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => loadData())

const filteredData = computed(() => {
  if (!searchText.value) return tableData.value
  const keyword = searchText.value.toLowerCase()
  return tableData.value.filter(
    (item) =>
      item.name.toLowerCase().includes(keyword) ||
      (item.code && item.code.toLowerCase().includes(keyword)),
  )
})

const saveProduct = async () => {
  if (!formData.name || !formData.code) return ElMessage.error('请填写完整信息')

  submitting.value = true
  try {
    await saveProductService(formData)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
    ElMessage.error('保存失败，请检查数据')
  } finally {
    submitting.value = false
  }
}

const openDialog = (type, row) => {
  dialogVisible.value = true
  if (type === 'add') {
    dialogTitle.value = '新增商品'
    isEdit.value = false
    Object.assign(formData, {
      id: null,
      code: '',
      name: '',
      categoryId: 1,
      brand: '',
      salePrice: 0,
      purchasePrice: 0,
      stock: 100,
      status: 1,
    })
  } else {
    dialogTitle.value = '编辑商品'
    isEdit.value = true
    Object.assign(formData, row)
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除吗？', '警告', { type: 'warning' }).then(async () => {
    await deleteProductService(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const toggleStatus = async (row) => {
  const updatedProduct = { ...row, status: row.status === 1 ? 0 : 1 }
  try {
    await saveProductService(updatedProduct)
    row.status = updatedProduct.status
    ElMessage.success(row.status === 1 ? '已上架' : '已下架')
  } catch (error) {
    console.error(error)
    ElMessage.error('操作失败')
  }
}

const handleAddCart = async (row) => {
  if (row.stock <= 0) return ElMessage.warning('库存不足')

  try {
    const cartItem = {
      productId: row.id,
      quantity: 1,
    }
    await addToCartService(cartItem)
    ElMessage.success('已成功加入购物车')
  } catch (error) {
    console.error(error)
  }
}
</script>

<style scoped>
.product-list-page {
  padding: 20px;
  background: white;
  border-radius: 8px;
}
.search-box {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}
</style>
