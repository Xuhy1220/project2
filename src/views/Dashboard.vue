<template>
  <div class="dashboard-container">
    <!-- 筛选区域 -->
    <div class="filter-section card">
      <div class="filter-title">区域筛选</div>
      <el-select
        v-model="filterOptions.region"
        placeholder="请选择区域"
        clearable
        style="width: 200px"
      >
        <el-option label="全部" value="全部" />
        <el-option
          v-for="region in regions"
          :key="region"
          :label="region"
          :value="region"
        />
      </el-select>
    </div>

    <!-- 数据加载状态 -->
    <el-skeleton
      v-if="loading"
      :rows="10"
      :columns="3"
      animated
    />

    <template v-else>
      <!-- 指标卡片区域 -->
      <div class="metrics-section">
        <el-row :gutter="20">
          <el-col :span="6">
            <MetricCard
              title="总用电量"
              value="dashboardData.metrics.totalUsage.value"
              unit="dashboardData.metrics.totalUsage.unit"
              growth="dashboardData.metrics.totalUsage.growth"
              icon="Meter"
              color="#667eea"
            />
          </el-col>
          <el-col :span="6">
            <MetricCard
              title="最大负荷"
              value="dashboardData.metrics.peakDemand.value"
              unit="dashboardData.metrics.peakDemand.unit"
              growth="dashboardData.metrics.peakDemand.growth"
              icon="Speedometer"
              color="#764ba2"
            />
          </el-col>
          <el-col :span="6">
            <MetricCard
              title="功率因数"
              value="dashboardData.metrics.powerFactor.value"
              unit="dashboardData.metrics.powerFactor.unit"
              growth="dashboardData.metrics.powerFactor.growth"
              icon="Refresh"
              color="#f093fb"
            />
          </el-col>
          <el-col :span="6">
            <MetricCard
              title="告警总数"
              value="dashboardData.metrics.alarmCount.value"
              unit="dashboardData.metrics.alarmCount.unit"
              growth="dashboardData.metrics.alarmCount.growth"
              icon="Warning"
              color="#f5576c"
            />
          </el-col>
        </el-row>
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <el-row :gutter="20">
          <el-col :span="16">
            <CardWithHeader title="用电趋势图">
              <TrendChart
                :data="dashboardData.trendData.usageTrend"
                :x-field="'date'"
                :y-field="'value'"
                :title="'用电量趋势'"
                :y-name="'万千瓦时'"
                :color="'#667eea'"
              />
            </CardWithHeader>
          </el-col>
          <el-col :span="8">
            <CardWithHeader title="行业用电占比">
              <PieChart
                :data="dashboardData.industryData"
                :name-field="'industry'"
                :value-field="'usage'"
                :title="'行业用电占比'"
              />
            </CardWithHeader>
          </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-top: 20px">
          <el-col :span="12">
            <CardWithHeader title="负荷趋势图">
              <TrendChart
                :data="dashboardData.trendData.demandTrend"
                :x-field="'date'"
                :y-field="'value'"
                :title="'负荷趋势'"
                :y-name="'万千瓦'"
                :color="'#764ba2'"
              />
            </CardWithHeader>
          </el-col>
          <el-col :span="12">
            <CardWithHeader title="功率因数趋势">
              <TrendChart
                :data="dashboardData.trendData.factorTrend"
                :x-field="'date'"
                :y-field="'value'"
                :title="'功率因数趋势'"
                :y-name="''"
                :color="'#f093fb'"
              />
            </CardWithHeader>
          </el-col>
        </el-row>
      </div>

      <!-- 排名区域 -->
      <div class="ranking-section">
        <CardWithHeader title="地区用电排名">
          <RankingTable :data="dashboardData.regionRanking" />
        </CardWithHeader>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useDashboard } from '../hooks/useDashboard'
import MetricCard from '../components/MetricCard.vue'
import CardWithHeader from '../components/CardWithHeader.vue'
import TrendChart from '../components/TrendChart.vue'
import PieChart from '../components/PieChart.vue'
import RankingTable from '../components/RankingTable.vue'

const { loading, dashboardData, filterOptions, refreshData } = useDashboard()

// 地区列表
const regions = ref([
  '北京市', '上海市', '天津市', '重庆市', '河北省', '山西省', '辽宁省',
  '吉林省', '黑龙江省', '江苏省', '浙江省', '安徽省', '福建省', '江西省',
  '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省',
  '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '内蒙古自治区',
  '新疆维吾尔自治区', '西藏自治区', '宁夏回族自治区', '台湾省', '香港特别行政区',
  '澳门特别行政区'
])
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f7f9fc;
  min-height: 100%;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-title {
  font-size: 16px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 16px;
}

.metrics-section {
  margin-bottom: 20px;
}

.charts-section {
  margin-bottom: 20px;
}

.ranking-section {
  margin-bottom: 20px;
}

// 响应式调整
@media (max-width: 1200px) {
  .metrics-section {
    .el-col {
      margin-bottom: 20px;
    }
  }
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 12px;
  }

  .metrics-section {
    .el-col {
      &:not(:last-child) {
        margin-bottom: 16px;
      }
    }
  }

  .charts-section {
    .el-col {
      margin-bottom: 16px;
    }
  }

  .filter-section {
    .el-select {
      width: 100% !important;
    }
  }
}
</style>