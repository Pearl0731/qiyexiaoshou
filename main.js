import { createApp } from 'vue'
import { createPinia } from 'pinia'

// 1. 引入 Element Plus 库
import ElementPlus from 'element-plus'
// 2. 引入 Element Plus 的样式
import 'element-plus/dist/index.css'
// 3. 引入图标库
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
import router from './router'

const app = createApp(App)

// 4. 使用 Element Plus
app.use(ElementPlus)

// 5. 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)

app.mount('#app')
