<template>
  <div class="alarm-container">
    <!-- 筛选区域 -->
    <div class="filter-section card">
      <div class="filter-title">告警筛选</div>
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
            v-model="filterOptions.status"
            placeholder="请选择状态"
            clearable
            size="small"
          >
            <el-option label="全部" value="全部" />
            <el-option label="未处理" value="未处理" />
            <el-option label="处理中" value="处理中" />
            <el-option label="已处理" value="已处理" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <el-select
            v-model="filterOptions.level"
            placeholder="请选择级别"
            clearable
            size="small"
          >
            <el-option label="全部" value="全部" />
            <el-option label="紧急" value="紧急" />
            <el-option label="重要" value="重要" />
            <el-option label="一般" value="一般" />
            <el-option label="提示" value="提示" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="6">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索告警ID或设备"
            size="small"
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button @click="handleSearch" size="small">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
        </el-col>
      </el-row>

      <div class="filter-actions" style="margin-top: 16px;">
        <el-button size="small" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
        <el-button size="small" type="danger" @click="batchHandleAlarms('已处理')" :disabled="selectedAlarms.length === 0">
          <el-icon><Check /></el-icon>
          批量处理
        </el-button>
        <el-button size="small" type="warning" @click="batchHandleAlarms('处理中')" :disabled="selectedAlarms.length === 0">
          <el-icon><Loading /></el-icon>
          批量设为处理中
        </el-button>
      </div>
    </div>

    <!-- 数据加载状态 -->
    <el-skeleton
      v-if="loading"
      :rows="10"
      :columns="6"
      animated
    />

    <template v-else>
      <!-- 告警统计卡片 -->
      <div class="alarm-stats-section">
        <el-row :gutter="20">
          <el-col :span="6">
            <MetricCard
              title="总告警数"
              value="totalAlarmCount"
              unit="条"
              growth="totalAlarmGrowth"
              icon="Warning"
              color="#f5576c"
            />
          </el-col>
          <el-col :span="6">
            <MetricCard
              title="未处理告警"
              value="pendingAlarmCount"
              unit="条"
              growth="pendingAlarmGrowth"
              icon="Clock"
              color="#fbbf24"
            />
          </el-col>
          <el-col :span="6">
            <MetricCard
              title="处理中告警"
              value="processingAlarmCount"
              unit="条"
              growth="processingAlarmGrowth"
              icon="Loading"
              color="#3b82f6"
            />
          </el-col>
          <el-col :span="6">
            <MetricCard
              title="已处理告警"
              value="resolvedAlarmCount"
              unit="条"
              growth="resolvedAlarmGrowth"
              icon="Check"
              color="#10b981"
            />
          </el-col>
        </el-row>
      </div>

      <!-- 告警列表 -->
      <div class="alarm-list-section">
        <CardWithHeader title="告警列表">
          <div class="table-wrapper">
            <el-table
              :data="alarmData.list"
              :height="500"
              stripe
              size="small"
              :row-key="(row) => row.id"
              v-loading="loading"
              @selection-change="handleSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="id" label="告警ID" width="140" show-overflow-tooltip />
              <el-table-column prop="type" label="告警类型" width="120" />
              <el-table-column prop="level" label="告警级别" width="100">
                <template #default="{ row }">
                  <el-tag :type="getLevelTagType(row.level)" size="small">{{ row.level }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="region" label="区域" width="120" show-overflow-tooltip />
              <el-table-column prop="equipment" label="设备" width="120" show-overflow-tooltip />
              <el-table-column prop="alarmTime" label="告警时间" width="160" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusTagType(row.status)" size="small">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button
                    size="small"
                    type="primary"
                    @click="viewAlarmDetail(row)"
                  >
                    <el-icon><View /></el-icon>
                    详情
                  </el-button>
                  <el-dropdown @command="(command) => handleAlarmAction(command, row)">
                    <el-button size="small" type="success">
                      <el-icon><MoreFilled /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="resolve" disabled="row.status === '已处理'">
                          <el-icon><Check /></el-icon>
                          设为已处理
                        </el-dropdown-item>
                        <el-dropdown-item command="process" disabled="row.status === '处理中' || row.status === '已处理'">
                          <el-icon><Loading /></el-icon>
                          设为处理中
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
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

    <!-- 告警详情弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="告警详情"
      width="600px"
      :before-close="closeDialog"
    >
      <div v-if="currentAlarm" class="alarm-detail">
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">告警ID:</label>
              <span class="detail-value">{{ currentAlarm.id }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">告警类型:</label>
              <span class="detail-value">{{ currentAlarm.type }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">告警级别:</label>
              <el-tag :type="getLevelTagType(currentAlarm.level)" size="small">{{ currentAlarm.level }}</el-tag>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">当前状态:</label>
              <el-tag :type="getStatusTagType(currentAlarm.status)" size="small">{{ currentAlarm.status }}</el-tag>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">告警区域:</label>
              <span class="detail-value">{{ currentAlarm.region }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">涉及设备:</label>
              <span class="detail-value">{{ currentAlarm.equipment }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <div class="detail-item">
              <label class="detail-label">告警时间:</label>
              <span class="detail-value">{{ currentAlarm.alarmTime }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <div class="detail-item">
              <label class="detail-label">告警描述:</label>
              <span class="detail-value">{{ currentAlarm.description }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="currentAlarm.handler">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">处理人:</label>
              <span class="detail-value">{{ currentAlarm.handler }}</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">关闭</el-button>
          <el-button
            type="primary"
            @click="handleAlarm(currentAlarm.id, '已处理')"
            :disabled="currentAlarm && currentAlarm.status === '已处理'"
          >
            <el-icon><Check /></el-icon>
            设为已处理
          </el-button>
          <el-button
            type="success"
            @click="handleAlarm(currentAlarm.id, '处理中')"
            :disabled="currentAlarm && (currentAlarm.status === '处理中' || currentAlarm.status === '已处理')"
          >
            <el-icon><Loading /></el-icon>
            设为处理中
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAlarm } from '../hooks/useAlarm'
import MetricCard from '../components/MetricCard.vue'
import CardWithHeader from '../components/CardWithHeader.vue'
import { View, MoreFilled, Check, Loading } from '@element-plus/icons-vue'

const {
  loading,
  alarmData,
  filterOptions,
  pagination,
  selectedAlarms,
  dialogVisible,
  currentAlarm,
  refreshData,
  handleAlarm,
  batchHandleAlarms,
  viewAlarmDetail,
  closeDialog,
  handlePageChange,
  handleSelectionChange
} = useAlarm()

// 响应式引用
const searchKeyword = ref('')

// 地区列表
const regions = ref([
  '北京市', '上海市', '天津市', '重庆市', '河北省', '山西省', '辽宁省',
  '吉林省', '黑龙江省', '江苏省', '浙江省', '安徽省', '福建省', '江西省',
  '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省',
  '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '内蒙古自治区',
  '新疆维吾尔自治区', '西藏自治区', '宁夏回族自治区', '台湾省', '香港特别行政区',
  '澳门特别行政区'
])

// 计算告警统计数据
const totalAlarmCount = computed(() => {
  return alarmData.value?.total || 0
})

const pendingAlarmCount = computed(() => {
  return alarmData.value?.list?.filter(item => item.status === '未处理').length || 0
})

const processingAlarmCount = computed(() => {
  return alarmData.value?.list?.filter(item => item.status === '处理中').length || 0
})

const resolvedAlarmCount = computed(() => {
  return alarmData.value?.list?.filter(item => item.status === '已处理').length || 0
})

// 计算增长率（模拟数据）
const totalAlarmGrowth = computed(() => {
  return randomFloat(-10, 20)
})

const pendingAlarmGrowth = computed(() => {
  return randomFloat(-20, 30)
})

const processingAlarmGrowth = computed(() => {
  return randomFloat(-15, 25)
})

const resolvedAlarmGrowth = computed(() => {
  return randomFloat(-5, 15)
})

// 获取级别标签类型
const getLevelTagType = (level) => {
  const typeMap = {
    '紧急': 'danger',
    '重要': 'warning',
    '一般': 'info',
    '提示': 'success'
  }
  return typeMap[level] || 'info'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    '未处理': 'danger',
    '处理中': 'warning',
    '已处理': 'success'
  }
  return typeMap[status] || 'info'
}

// 处理告警操作
const handleAlarmAction = (command, row) => {
  if (command === 'resolve') {
    handleAlarm(row.id, '已处理')
  } else if (command === 'process') {
    handleAlarm(row.id, '处理中')
  }
}

// 处理搜索
const handleSearch = () => {
  if (!searchKeyword.value) {
    refreshData()
    return
  }

  // 过滤数据（模拟搜索功能）
  const filteredList = alarmData.value?.list?.filter(item =>
    item.id.includes(searchKeyword.value) ||
    item.equipment.includes(searchKeyword.value)
  ) || []

  // 更新显示数据
  alarmData.value = {
    ...alarmData.value,
    list: filteredList,
    total: filteredList.length
  }
}

// 生成随机小数
const randomFloat = (min, max, decimals = 1) => {
  const num = Math.random() * (max - min) + min
  return parseFloat(num.toFixed(decimals))
}
</script>

<style lang="scss" scoped>
.alarm-container {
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
  flex-wrap: wrap;
}

.alarm-stats-section {
  margin-bottom: 20px;
}

.alarm-list-section {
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

.alarm-detail {
  padding: 10px 0;

  .detail-item {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .detail-label {
    font-weight: 500;
    color: #475569;
    width: 100px;
    text-align: right;
  }

  .detail-value {
    flex: 1;
    color: #1e293b;
    word-break: break-all;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

// 响应式调整
@media (max-width: 1200px) {
  .filter-actions {
    gap: 6px;
  }
}

@media (max-width: 768px) {
  .alarm-container {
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

  .alarm-stats-section {
    margin-bottom: 16px;
  }

  .table-wrapper {
    .el-table {
      font-size: 12px;

      .el-table__header-wrapper th {
        padding: 10px 0;
        font-size: 12px;
      }

      .el-table__body-wrapper td {
        padding: 10px 0;
        font-size: 12px;
      }
    }
  }

  .pagination-wrapper {
    justify-content: center;
  }

  .alarm-detail {
    .detail-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;

      .detail-label {
        width: auto;
        text-align: left;
      }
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

  .alarm-detail {
    padding: 5px 0;

    .detail-item {
      margin-bottom: 12px;

      .detail-label {
        font-size: 12px;
      }

      .detail-value {
        font-size: 12px;
      }
    }
  }
}
</style>