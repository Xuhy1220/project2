<template>
  <div class="dashboard-container">
    <h1>数据看板</h1>
    
    <div class="filter-section">
      <label>区域筛选：</label>
      <el-select
        v-model="filterOptions.region"
        placeholder="请选择区域"
        clearable
        style="width: 200px"
      >
        <el-option label="全部" value="全部" />
        <el-option label="北京市" value="北京市" />
        <el-option label="上海市" value="上海市" />
        <el-option label="广东省" value="广东省" />
      </el-select>
    </div>

    <el-skeleton
      v-if="loading"
      :rows="5"
      animated
    />

    <template v-else>
      <div class="metrics-section">
        <div class="metric-card">
          <h3>总用电量</h3>
          <p class="metric-value">{{ dashboardData?.totalUsage || 0 }} kWh</p>
          <p class="metric-growth">+5.2%</p>
        </div>
        
        <div class="metric-card">
          <h3>最大负荷</h3>
          <p class="metric-value">{{ dashboardData?.peakLoad || 0 }} MW</p>
          <p class="metric-growth">+2.1%</p>
        </div>
        
        <div class="metric-card">
          <h3>用电趋势</h3>
          <p class="metric-value">{{ dashboardData?.trend || 0 }} %</p>
          <p class="metric-growth">+8.3%</p>
        </div>
      </div>

      <div class="chart-section">
        <h3>月度用电趋势</h3>
        <div style="height: 300px; background: #f5f5f5; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
          <p>图表区域</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../mock'

const loading = ref(false)
const dashboardData = ref(null)
const filterOptions = ref({
  region: '全部'
})

const fetchDashboardData = async (params = {}) => {
  loading.value = true

  try {
    const response = await api.getDashboardData(params)
    if (response.code === 200) {
      dashboardData.value = response.data
    } else {
      ElMessage.error('获取数据失败：' + response.message)
    }
  } catch (error) {
    ElMessage.error('获取数据失败：' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDashboardData(filterOptions.value)
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

h1 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.filter-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.filter-section label {
  margin-right: 12px;
  color: #666;
}

.metrics-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.metric-card {
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  text-align: center;
}

.metric-card h3 {
  font-size: 16px;
  margin-bottom: 12px;
  color: #666;
}

.metric-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.metric-growth {
  font-size: 14px;
  color: #10b981;
}

.chart-section {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.chart-section h3 {
  font-size: 18px;
  margin-bottom: 16px;
  color: #333;
}
</style>
