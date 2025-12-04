<template>
  <div class="analysis-container">
    <!-- 筛选区域 -->
    <div class="filter-section card">
      <div class="filter-title">数据筛选</div>
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <el-select
            v-model="filterOptions.region"
            placeholder="请选择区域"
            clearable
            size="small"
          >
            <el-option label="全部" value="全部" />
            <el-option
              v-for="region in regions"
              :key="region"
              :label="region"
              :value="region"
            />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <el-select
            v-model="filterOptions.industry"
            placeholder="请选择行业"
            clearable
            size="small"
          >
            <el-option label="全部" value="全部" />
            <el-option
              v-for="industry in industries"
              :key="industry"
              :label="industry"
              :value="industry"
            />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <el-date-picker
            v-model="filterOptions.startDate"
            type="date"
            placeholder="开始日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            size="small"
          />
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <el-date-picker
            v-model="filterOptions.endDate"
            type="date"
            placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            size="small"
          />
        </el-col>
      </el-row>
      <div class="filter-actions" style="margin-top: 16px;">
        <el-button size="small" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
        <el-button size="small" type="primary" @click="exportData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 数据加载状态 -->
    <el-skeleton
      v-if="loading"
      :rows="15"
      :columns="4"
      animated
    />

    <template v-else>
      <!-- 趋势分析区域 -->
      <div class="trend-analysis-section">
        <CardWithHeader title="用电趋势分析">
          <TrendChart
            :data="analysisData.trendAnalysis.dailyUsage"
            :x-field="'date'"
            :y-field="'value'"
            :title="'每日用电量趋势'"
            :y-name="'万千瓦时'"
            :color="'#667eea'"
            :area-style="true"
          />
        </CardWithHeader>
      </div>

      <!-- 月度对比区域 -->
      <div class="monthly-comparison-section">
        <CardWithHeader title="月度用电对比">
          <BarChart
            :data="analysisData.trendAnalysis.monthlyComparison"
            :x-field="'month'"
            :y-field="'usage'"
            :title="'月度用电量对比'"
            :y-name="'万千瓦时'"
            :color="'#764ba2'"
          />
        </CardWithHeader>
      </div>

      <!-- 行业与地区分析区域 -->
      <div class="industry-region-analysis-section">
        <el-row :gutter="20">
          <el-col :span="12">
            <CardWithHeader title="行业用电分析">
              <PieChart
                :data="analysisData.industryAnalysis"
                :name-field="'industry'"
                :value-field="'usage'"
                :title="'行业用电占比'"
                :legend-position="'bottom'"
              />
            </CardWithHeader>
          </el-col>
          <el-col :span="12">
            <CardWithHeader title="地区用电分析">
              <RankingTable
                :data="analysisData.regionAnalysis"
                :name-field="'region'"
                :value-field="'usage'"
                :growth-field="'growth'"
                :name-label="'地区'"
                :value-label="'用电量'"
                :growth-label="'增长率'"
                :value-unit="'万千瓦时'"
                :loading="loading"
              />
            </CardWithHeader>
          </el-col>
        </el-row>
      </div>

      <!-- 数据明细区域 -->
      <div class="data-detail-section">
        <CardWithHeader title="用电数据明细">
          <div class="table-wrapper">
            <el-table
              :data="analysisData.detailData.list"
              :height="500"
              stripe
              size="small"
              :row-key="(row) => row.id"
              v-loading="loading"
            >
              <el-table-column type="index" label="序号" width="60" />
              <el-table-column prop="date" label="日期" width="120" />
              <el-table-column prop="region" label="地区" width="150" show-overflow-tooltip />
              <el-table-column prop="industry" label="行业" width="120" />
              <el-table-column
                prop="usage"
                label="用电量(万千瓦时)"
                width="150"
                align="right"
              >
                <template #default="{ row }">
                  {{ formatNumber(row.usage) }}
                </template>
              </el-table-column>
              <el-table-column
                prop="peakDemand"
                label="最大负荷(万千瓦)"
                width="150"
                align="right"
              >
                <template #default="{ row }">
                  {{ formatNumber(row.peakDemand) }}
                </template>
              </el-table-column>
              <el-table-column
                prop="powerFactor"
                label="功率因数"
                width="120"
                align="right"
              >
                <template #default="{ row }">
                  {{ row.powerFactor.toFixed(4) }}
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[20, 50, 100, 200]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handlePageChange"
              @current-change="handlePageChange"
              small
            />
          </div>
        </CardWithHeader>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAnalysis } from '../hooks/useAnalysis'
import CardWithHeader from '../components/CardWithHeader.vue'
import TrendChart from '../components/TrendChart.vue'
import BarChart from '../components/BarChart.vue'
import PieChart from '../components/PieChart.vue'
import RankingTable from '../components/RankingTable.vue'
import { formatNumber } from '../utils'

const { loading, analysisData, filterOptions, pagination, refreshData, exportData, handlePageChange } = useAnalysis()

// 地区列表
const regions = ref([
  '北京市', '上海市', '天津市', '重庆市', '河北省', '山西省', '辽宁省',
  '吉林省', '黑龙江省', '江苏省', '浙江省', '安徽省', '福建省', '江西省',
  '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省',
  '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '内蒙古自治区',
  '新疆维吾尔自治区', '西藏自治区', '宁夏回族自治区', '台湾省', '香港特别行政区',
  '澳门特别行政区'
])

// 行业列表
const industries = ref([
  '工业', '商业', '居民生活', '农业', '服务业', '交通运输业', '建筑业', '公共事业'
])
</script>

<style lang="scss" scoped>
.analysis-container {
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

.filter-actions {
  display: flex;
  gap: 8px;
}

.trend-analysis-section {
  margin-bottom: 20px;
}

.monthly-comparison-section {
  margin-bottom: 20px;
}

.industry-region-analysis-section {
  margin-bottom: 20px;
}

.data-detail-section {
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 16px;
  overflow: hidden;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

  .el-table {
    border-radius: 4px;
    overflow: hidden;
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

// 响应式调整
@media (max-width: 1200px) {
  .industry-region-analysis-section {
    .el-col {
      margin-bottom: 20px;
    }
  }
}

@media (max-width: 768px) {
  .analysis-container {
    padding: 12px;
  }

  .filter-section {
    padding: 16px;
  }

  .filter-actions {
    flex-direction: column;
    gap: 6px;

    .el-button {
      width: 100%;
    }
  }

  .industry-region-analysis-section {
    .el-col {
      &:not(:last-child) {
        margin-bottom: 16px;
      }
    }
  }

  .pagination-wrapper {
    justify-content: center;
  }

  .table-wrapper {
    .el-table {
      font-size: 12px;
    }
  }
}

@media (max-width: 480px) {
  .filter-section {
    padding: 12px;

    .filter-title {
      font-size: 14px;
    }
  }

  .table-wrapper {
    .el-table {
      font-size: 11px;

      .el-table__header-wrapper th {
        padding: 8px 0;
        font-size: 11px;
      }

      .el-table__body-wrapper td {
        padding: 8px 0;
        font-size: 11px;
      }
    }
  }

  .pagination-wrapper {
    .el-pagination {
      .el-pagination__sizes {
        display: none;
      }

      .el-pagination__total {
        font-size: 12px;
      }
    }
  }
}
</style>