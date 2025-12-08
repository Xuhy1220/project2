<template>
  <div class="topology-container">
    <h1>电力设备拓扑关系图</h1>

    <div class="filter-section">
      <el-card class="filter-card">
        <div class="filter-group">
          <label>设备类型：</label>
          <el-select
            v-model="filterOptions.type"
            placeholder="全部类型"
            clearable
            style="width: 150px"
            @change="handleFilterChange"
          >
            <el-option label="全部" value="" />
            <el-option label="变电站" value="substation" />
            <el-option label="变压器" value="transformer" />
            <el-option label="输电线路" value="line" />
          </el-select>
        </div>

        <div class="filter-group">
          <label>设备状态：</label>
          <el-select
            v-model="filterOptions.status"
            placeholder="全部状态"
            clearable
            style="width: 150px"
            @change="handleFilterChange"
          >
            <el-option label="全部" value="" />
            <el-option label="正常" value="normal" />
            <el-option label="重载" value="heavyload" />
            <el-option label="过载" value="overload" />
          </el-select>
        </div>

        <div class="filter-actions">
          <el-button type="primary" @click="handleFilterChange">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetFilters">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </el-card>
    </div>

    <div class="topology-main">
      <el-card class="chart-card">
        <PowerTopologyChart
          ref="topologyChartRef"
          :data="topologyData"
          @node-click="handleNodeClick"
          @node-dblclick="handleNodeDblclick"
        />
      </el-card>

      <el-card class="detail-card" v-if="selectedNode">
        <div class="detail-header">
          <h3>设备详情</h3>
          <el-button type="text" size="small" @click="closeDetail">
            <el-icon><Close /></el-icon>
          </el-button>
        </div>

        <div class="detail-content">
          <div class="detail-item">
            <label>设备名称：</label>
            <span>{{ selectedNode.name }}</span>
          </div>

          <div class="detail-item">
            <label>设备类型：</label>
            <span>{{ getTypeLabel(selectedNode.type) }}</span>
          </div>

          <div class="detail-item">
            <label>设备状态：</label>
            <el-tag :type="getStatusTagType(selectedNode.status)">
              {{ getStatusLabel(selectedNode.status) }}
            </el-tag>
          </div>

          <div class="detail-item">
            <label>设备ID：</label>
            <span>{{ selectedNode.id }}</span>
          </div>

          <div class="detail-item" v-if="selectedNode.capacity">
            <label>额定容量：</label>
            <span>{{ selectedNode.capacity }} MVA</span>
          </div>

          <div class="detail-item" v-if="selectedNode.load">
            <label>当前负载：</label>
            <span>{{ selectedNode.load }}%</span>
          </div>

          <div class="detail-item" v-if="selectedNode.voltage">
            <label>电压等级：</label>
            <span>{{ selectedNode.voltage }} kV</span>
          </div>

          <div class="detail-item" v-if="selectedNode.location">
            <label>安装位置：</label>
            <span>{{ selectedNode.location }}</span>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Close } from '@element-plus/icons-vue'
import { api } from '../mock'
import PowerTopologyChart from '../components/PowerTopologyChart.vue'

const topologyChartRef = ref(null)
const topologyData = ref({ nodes: [], links: [] })
const selectedNode = ref(null)
const loading = ref(false)

const filterOptions = ref({
  type: '',
  status: ''
})

const fetchTopologyData = async (params = {}) => {
  loading.value = true

  try {
    const response = await api.getTopologyData(params)
    if (response.code === 200) {
      topologyData.value = response.data
    } else {
      ElMessage.error('获取拓扑数据失败：' + response.message)
    }
  } catch (error) {
    ElMessage.error('获取拓扑数据失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const handleFilterChange = () => {
  fetchTopologyData(filterOptions.value)
}

const resetFilters = () => {
  filterOptions.value = {
    type: '',
    status: ''
  }
  fetchTopologyData()
}

const handleNodeClick = (node) => {
  selectedNode.value = node
}

const handleNodeDblclick = (node) => {
  if (topologyChartRef.value) {
    topologyChartRef.value.highlightNode(node)
  }
}

const closeDetail = () => {
  selectedNode.value = null
}

const getTypeLabel = (type) => {
  const labels = {
    substation: '变电站',
    transformer: '变压器',
    line: '输电线路'
  }
  return labels[type] || type
}

const getStatusLabel = (status) => {
  const labels = {
    normal: '正常',
    heavyload: '重载',
    overload: '过载'
  }
  return labels[status] || status
}

const getStatusTagType = (status) => {
  const types = {
    normal: 'success',
    heavyload: 'warning',
    overload: 'danger'
  }
  return types[status] || 'info'
}

onMounted(() => {
  fetchTopologyData()
})
</script>

<style lang="scss" scoped>
.topology-container {
  padding: 20px;
  height: 100%;
  box-sizing: border-box;

  h1 {
    font-size: 24px;
    margin-bottom: 20px;
    color: #333;
  }
}

.filter-section {
  margin-bottom: 20px;

  .filter-card {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
}

.filter-group {
  display: inline-block;
  margin-right: 20px;
  margin-bottom: 10px;

  label {
    margin-right: 12px;
    color: #666;
    font-weight: 500;
  }
}

.filter-actions {
  display: inline-block;
  margin-left: 20px;

  button {
    margin-right: 10px;
  }
}

.topology-main {
  display: flex;
  height: calc(100% - 140px);
  gap: 20px;

  .chart-card {
    flex: 1;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 20px;
    display: flex;
    flex-direction: column;

    :deep(.topology-chart) {
      flex: 1;
      width: 100%;
      height: 100%;
    }
  }

  .detail-card {
    width: 350px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;

  h3 {
    margin: 0;
    font-size: 18px;
    color: #333;
  }
}

.detail-content {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.detail-item {
  margin-bottom: 16px;
  display: flex;
  align-items: center;

  label {
    width: 100px;
    color: #666;
    font-weight: 500;
  }

  span, el-tag {
    flex: 1;
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .topology-main {
    flex-direction: column;

    .detail-card {
      width: 100%;
      height: 300px;
    }
  }
}
</style>
