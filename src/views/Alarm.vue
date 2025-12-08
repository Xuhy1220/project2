<template>
  <div class="alarm-container">
    <h1>告警管理</h1>
    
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
      
      <label style="margin-left: 20px;">告警级别：</label>
      <el-select
        v-model="filterOptions.severity"
        placeholder="请选择告警级别"
        clearable
        style="width: 120px"
      >
        <el-option label="全部" value="all" />
        <el-option label="紧急" value="critical" />
        <el-option label="重要" value="important" />
        <el-option label="一般" value="normal" />
      </el-select>
      
      <el-button type="primary" @click="refreshData" style="margin-left: 20px;">
        <el-icon><Refresh /></el-icon>
        刷新数据
      </el-button>
    </div>

    <el-skeleton
      v-if="loading"
      :rows="5"
      animated
    />

    <template v-else>
      <div class="stats-section">
        <div class="stat-card">
          <h3>紧急告警</h3>
          <p class="stat-value">{{ alarmData?.critical || 0 }}</p>
        </div>
        
        <div class="stat-card">
          <h3>重要告警</h3>
          <p class="stat-value">{{ alarmData?.important || 0 }}</p>
        </div>
        
        <div class="stat-card">
          <h3>一般告警</h3>
          <p class="stat-value">{{ alarmData?.normal || 0 }}</p>
        </div>
      </div>

      <div class="alarm-list">
        <h3>告警列表</h3>
        <el-table
          :data="alarmData?.alarms || []"
          style="width: 100%"
        >
          <el-table-column
            prop="region"
            label="区域"
            width="120"
          />
          <el-table-column
            prop="type"
            label="告警类型"
            width="150"
          />
          <el-table-column
            prop="message"
            label="告警信息"
            min-width="200"
          />
          <el-table-column
            prop="severity"
            label="告警级别"
            width="100"
          />
          <el-table-column
            prop="timestamp"
            label="发生时间"
            width="180"
          />
          <el-table-column
            label="操作"
            width="150"
            fixed="right"
          >
            <template #default="{ row }">
              <el-button size="small" @click="handleAlarm(row.id, 'acknowledge')">确认</el-button>
              <el-button size="small" type="success" @click="handleAlarm(row.id, 'resolve')">处理</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { api } from '../mock'

const loading = ref(false)
const alarmData = ref(null)
const filterOptions = ref({
  region: '全部',
  severity: 'all'
})

const fetchAlarmData = async (params = {}) => {
  loading.value = true

  try {
    const response = await api.getAlarmData(params)
    if (response.code === 200) {
      alarmData.value = response.data
    } else {
      ElMessage.error('获取数据失败：' + response.message)
    }
  } catch (error) {
    ElMessage.error('获取数据失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  fetchAlarmData(filterOptions.value)
}

const handleAlarm = async (alarmId, action) => {
  try {
    const response = await api.handleAlarm(alarmId, action)
    if (response.code === 200) {
      ElMessage.success(action === 'acknowledge' ? '告警已确认' : '告警已处理')
      fetchAlarmData(filterOptions.value)
    } else {
      ElMessage.error('操作失败：' + response.message)
    }
  } catch (error) {
    ElMessage.error('操作失败：' + error.message)
  }
}

onMounted(() => {
  fetchAlarmData(filterOptions.value)
})
</script>

<style scoped>
.alarm-container {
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

.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  text-align: center;
}

.stat-card h3 {
  font-size: 16px;
  margin-bottom: 12px;
  color: #666;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.alarm-list {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.alarm-list h3 {
  font-size: 18px;
  margin-bottom: 16px;
  color: #333;
}
</style>
