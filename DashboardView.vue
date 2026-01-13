<template>
  <div class="dashboard-page" v-loading="loading">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="card-header">
            <span>今日销售额</span>
            <el-tag type="success">日</el-tag>
          </div>
          <div class="card-value">¥ {{ stats.todaySales || '0.00' }}</div>
          <div class="card-footer">昨日：¥ {{ stats.yesterdaySales || '0.00' }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="card-header">
            <span>订单总数</span>
            <el-tag type="primary">月</el-tag>
          </div>
          <div class="card-value">{{ stats.orderStats?.totalOrders || 0 }} 单</div>
          <div class="card-footer">今日新增：{{ stats.orderStats?.todayOrders || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="card-header">
            <span>库存预警</span>
            <el-tag type="danger">急</el-tag>
          </div>
          <div class="card-value" style="color: red">{{ stats.lowStockCount || 0 }} 种</div>
          <div class="card-footer">需尽快补货</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="card-header">
            <span>注册用户</span>
            <el-tag type="warning">总</el-tag>
          </div>
          <div class="card-value">{{ stats.activeUsers || 0 }} 人</div>
          <div class="card-footer">持续增长中</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="chart-header">
              <span>📊 近七日销售趋势</span>
            </div>
          </template>
          <div ref="lineChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="chart-header">
              <span>🔥 热销商品 Top 5</span>
            </div>
          </template>
          <div ref="pieChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  getDashboardStatsService,
  getSalesTrendService,
  getHotProductsService,
} from '@/api/dashboard'

const loading = ref(false)
const lineChartRef = ref(null)
const pieChartRef = ref(null)

// 存储顶部卡片数据
const stats = reactive({
  todaySales: 0,
  yesterdaySales: 0,
  lowStockCount: 0,
  activeUsers: 0,
  orderStats: {
    totalOrders: 0,
    todayOrders: 0,
  },
})

// 初始化
onMounted(async () => {
  loading.value = true
  try {
    // 1. 获取卡片数据
    const res = await getDashboardStatsService()
    Object.assign(stats, res)

    // 2. 初始化图表
    await initCharts()
  } catch (error) {
    console.error(error)
    ElMessage.error('加载看板数据失败')
  } finally {
    loading.value = false
  }
})

const initCharts = async () => {
  // --- 初始化折线图 ---
  if (lineChartRef.value) {
    try {
      const trendRes = await getSalesTrendService()
      // 如果后端没数据，trendRes 可能是空数组，防止报错
      const data = trendRes || []

      const xData = data.map((item) => item.date)
      const yData = data.map((item) => item.sales)

      const lineChart = echarts.init(lineChartRef.value)
      const lineOption = {
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: xData,
        },
        yAxis: { type: 'value' },
        series: [
          {
            name: '销售额',
            type: 'line',
            smooth: true,
            data: yData,
            itemStyle: { color: '#409EFF' },
            areaStyle: { opacity: 0.2 },
          },
        ],
      }
      lineChart.setOption(lineOption)

      // 监听窗口大小变化
      window.addEventListener('resize', () => lineChart.resize())
    } catch (e) {
      console.error('加载折线图失败', e)
    }
  }

  // --- 初始化饼图 ---
  if (pieChartRef.value) {
    try {
      const hotRes = await getHotProductsService()
      const data = hotRes || []

      const pieChart = echarts.init(pieChartRef.value)
      const pieOption = {
        tooltip: { trigger: 'item' },
        legend: { bottom: '0%' },
        series: [
          {
            name: '销量',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2,
            },
            data: data.length > 0 ? data : [{ name: '暂无数据', value: 0 }], // 处理空数据
          },
        ],
      }
      pieChart.setOption(pieOption)

      window.addEventListener('resize', () => pieChart.resize())
    } catch (e) {
      console.error('加载饼图失败', e)
    }
  }
}
</script>

<style scoped>
.data-card {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #909399;
}
.card-value {
  font-size: 28px;
  font-weight: bold;
  margin: 10px 0;
  color: #303133;
}
.card-footer {
  font-size: 12px;
  color: #909399;
}
</style>
