import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

// 定义一个叫 'cart' 的仓库
export const useCartStore = defineStore('cart', () => {
  // 1. 仓库里的数据 (State)
  const cartList = ref([])

  // 2. 计算属性 (Getters)
  // 计算总价
  const totalAmount = computed(() => {
    return cartList.value.reduce((sum, item) => sum + item.price * item.count, 0).toFixed(2)
  })
  // 计算总数量
  const totalCount = computed(() => {
    return cartList.value.reduce((sum, item) => sum + item.count, 0)
  })

  // 3. 动作 (Actions)
  // 添加商品到购物车
  const addToCart = (product) => {
    // 检查购物车里是不是已经有这个商品了
    const existingItem = cartList.value.find((item) => item.id === product.id)

    if (existingItem) {
      // 如果有，数量 +1
      existingItem.count++
    } else {
      // 如果没有，推入新商品，初始数量为 1
      cartList.value.push({
        id: product.id,
        name: product.name,
        price: product.price,
        count: 1,
      })
    }
    ElMessage.success(`已将 ${product.name} 加入购物车`)
  }

  // 从购物车移除
  const removeFromCart = (id) => {
    const index = cartList.value.findIndex((item) => item.id === id)
    if (index !== -1) {
      cartList.value.splice(index, 1)
    }
  }

  // 清空购物车
  const clearCart = () => {
    cartList.value = []
  }

  return { cartList, totalAmount, totalCount, addToCart, removeFromCart, clearCart }
})
