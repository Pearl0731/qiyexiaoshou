<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <div class="header-title">
          <h3>{{ isRegister ? '欢迎注册新账号' : '企业销售管理系统' }}</h3>
        </div>
      </template>

      <el-form label-position="top" :model="form" :rules="rules" ref="formRef">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            :prefix-icon="Lock"
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword" v-if="isRegister">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
            :prefix-icon="Lock"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" style="width: 100%" :loading="loading" @click="handleSubmit">
            {{ isRegister ? '立即注册' : '立即登录' }}
          </el-button>
        </el-form-item>

        <div class="toggle-box">
          <el-link type="primary" :underline="false" @click="toggleMode">
            {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
          </el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue' // 使用图标让界面更好看
// 引入登录和注册接口
import { userLoginService, userRegisterService } from '@/api/auth'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const isRegister = ref(false) // 默认为登录模式
const formRef = ref(null) // 表单引用

const form = reactive({
  username: '',
  password: '',
  confirmPassword: '', // 注册专用字段
})

// 表单验证规则
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 5, max: 20, message: '长度在 5 到 20 个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    {
      validator: (rule, value, callback) => {
        // 只有在注册模式下才校验这个
        if (isRegister.value) {
          if (value === '') {
            callback(new Error('请再次输入密码'))
          } else if (value !== form.password) {
            callback(new Error('两次输入密码不一致!'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

// 切换 登录/注册 模式
const toggleMode = () => {
  isRegister.value = !isRegister.value
  // 切换时清空密码框，避免混淆
  form.password = ''
  form.confirmPassword = ''
  // 清除验证红字
  if (formRef.value) formRef.value.clearValidate()
}

// 提交处理（核心逻辑）
const handleSubmit = async () => {
  if (!formRef.value) return

  // 1. 校验表单
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        if (isRegister.value) {
          // === 注册逻辑 ===
          // 调用注册接口，只传 username 和 password
          await userRegisterService({
            username: form.username,
            password: form.password,
          })
          ElMessage.success('注册成功！请登录')
          // 注册完自动切回登录模式
          isRegister.value = false
          form.password = ''
          form.confirmPassword = ''
        } else {
          // === 登录逻辑 ===
          const res = await userLoginService({
            username: form.username,
            password: form.password,
          })
          // 保存 Token 和用户信息
          userStore.setToken(res.token)
          userStore.setUserInfo(res.user)

          ElMessage.success('登录成功')
          router.push('/') // 跳转到首页
        }
      } catch (error) {
        // 错误通常会在 request.js 中拦截并弹出，这里无需重复弹窗
        console.error(error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
}
.login-card {
  width: 420px;
  border-radius: 8px;
}
.header-title {
  text-align: center;
  margin-bottom: 0;
}
.header-title h3 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}
.toggle-box {
  text-align: right;
  margin-top: -10px; /* 让链接稍微靠上一点 */
}
</style>
