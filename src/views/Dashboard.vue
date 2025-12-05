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
          <p class="metric-value">{{ (dashboardData?.metrics?.totalUsage?.value || 0).toFixed(2) }} kWh</p>
          <p class="metric-growth">{{ dashboardData?.metrics?.totalUsage?.growth >= 0 ? '+' : ''}}{{ (dashboardData?.metrics?.totalUsage?.growth || 0).toFixed(2) }}%</p>
        </div>
        
        <div class="metric-card">
          <h3>最大负荷</h3>
          <p class="metric-value">{{ (dashboardData?.metrics?.peakDemand?.value || 0).toFixed(2) }} MW</p>
          <p class="metric-growth">{{ dashboardData?.metrics?.peakDemand?.growth >= 0 ? '+' : ''}}{{ (dashboardData?.metrics?.peakDemand?.growth || 0).toFixed(2) }}%</p>
        </div>
        
        <div class="metric-card">
          <h3>功率因数</h3>
          <p class="metric-value">{{ (dashboardData?.metrics?.powerFactor?.value || 0).toFixed(4) }}</p>
          <p class="metric-growth">{{ dashboardData?.metrics?.powerFactor?.growth >= 0 ? '+' : ''}}{{ (dashboardData?.metrics?.powerFactor?.growth || 0).toFixed(4) }}</p>
        </div>
        
        <div class="metric-card">
          <h3>告警数量</h3>
          <p class="metric-value">{{ (dashboardData?.metrics?.alarmCount?.value || 0).toFixed(0) }} 条</p>
          <p class="metric-growth">{{ dashboardData?.metrics?.alarmCount?.growth >= 0 ? '+' : ''}}{{ (dashboardData?.metrics?.alarmCount?.growth || 0).toFixed(2) }}%</p>
        </div>
      </div>

      <div class="chart-section">
        <h3>月度用电趋势</h3>
        <TrendChart
          :data="dashboardData?.trendData?.usageTrend || []"
          :x-field="'date'"
          :y-field="'value'"
          :title="'月度用电趋势'"
          :y-name="'万千瓦时'"
          :color="'#667eea'"
          :area-style="true"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../mock'
import TrendChart from '../components/TrendChart.vue'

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
