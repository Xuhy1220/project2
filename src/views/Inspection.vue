<template>
  <div class="inspection-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>电力设备巡检管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="showCreatePlanDialog">
          <el-icon><Plus /></el-icon>
          新建巡检计划
        </el-button>
        <el-button type="success" @click="exportAllData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 数据统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><List /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">巡检计划总数</p>
            <p class="stat-value">{{ stats.totalPlans }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon success">
            <el-icon><Check /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">今日已完成</p>
            <p class="stat-value">{{ stats.todayCompleted }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon warning">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">待处理异常</p>
            <p class="stat-value">{{ stats.pendingExceptions }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon info">
            <el-icon><DataAnalysis /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">本月完成率</p>
            <p class="stat-value">{{ stats.monthlyCompletionRate }}%</p>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <div class="chart-card">
          <h3>巡检完成率趋势</h3>
          <div ref="completionRateChart" class="chart-container"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card">
          <h3>设备状态分布</h3>
          <div ref="deviceStatusChart" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选和标签切换 -->
    <div class="filter-section">
      <el-input
        v-model="filters.searchText"
        placeholder="搜索设备名称或巡检员..."
        clearable
        style="width: 300px; margin-right: 10px;"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-select
        v-model="filters.planStatus"
        placeholder="选择状态"
        clearable
        style="width: 150px; margin-right: 10px;"
      >
        <el-option label="待执行" value="pending"></el-option>
        <el-option label="执行中" value="in_progress"></el-option>
        <el-option label="已完成" value="completed"></el-option>
        <el-option label="已取消" value="cancelled"></el-option>
      </el-select>
      <el-date-picker
        v-model="filters.dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 320px;"
      >
      </el-date-picker>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model:activeName="activeTab" class="inspection-tabs">
      <!-- 巡检计划标签页 -->
      <el-tab-pane label="巡检计划" name="plans">
        <div class="tab-content">
          <el-table
            :data="filteredPlans"
            style="width: 100%"
            v-loading="loading"
          >
            <el-table-column prop="planName" label="计划名称" min-width="120"></el-table-column>
            <el-table-column prop="deviceName" label="设备名称" min-width="100"></el-table-column>
            <el-table-column prop="inspector" label="巡检员" min-width="80"></el-table-column>
            <el-table-column prop="scheduledDate" label="计划日期" min-width="120">
              <template #default="{ row }">
                {{ formatDate(row.scheduledDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" min-width="80">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="completionRate" label="完成率" min-width="80">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.completionRate"
                  :show-text="true"
                  text-inside
                  stroke-width="8"
                ></el-progress>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="120" fixed="right">
              <template #default="{ row }">
                <el-button
                  size="small"
                  @click="editPlan(row)"
                  :disabled="row.status === 'completed' || row.status === 'cancelled'"
                >
                  编辑
                </el-button>
                <el-button
                  size="small"
                  type="primary"
                  @click="startInspection(row)"
                  :disabled="row.status !== 'pending'"
                >
                  开始
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="cancelPlan(row)"
                  :disabled="row.status === 'completed'"
                >
                  取消
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="plansPagination.page"
              v-model:page-size="plansPagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="filteredPlans.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handlePlansSizeChange"
              @current-change="handlePlansCurrentChange"
            >
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>

      <!-- 巡检记录标签页 -->
      <el-tab-pane label="巡检记录" name="records">
        <div class="tab-content">
          <el-table
            :data="filteredRecords"
            style="width: 100%"
            v-loading="loading"
          >
            <el-table-column prop="recordId" label="记录ID" min-width="100"></el-table-column>
            <el-table-column prop="planName" label="计划名称" min-width="120"></el-table-column>
            <el-table-column prop="deviceName" label="设备名称" min-width="100"></el-table-column>
            <el-table-column prop="inspector" label="巡检员" min-width="80"></el-table-column>
            <el-table-column prop="inspectionDate" label="巡检日期" min-width="120">
              <template #default="{ row }">
                {{ formatDateTime(row.inspectionDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" min-width="80">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="hasException" label="是否异常" min-width="80">
              <template #default="{ row }">
                <el-tag :type="row.hasException ? 'danger' : 'success'">
                  {{ row.hasException ? '异常' : '正常' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="100" fixed="right">
              <template #default="{ row }">
                <el-button
                  size="small"
                  @click="viewRecord(row)"
                >
                  查看
                </el-button>
                <el-button
                  size="small"
                  type="primary"
                  @click="addException(row)"
                  :disabled="row.status === 'completed' || row.hasException"
                >
                  异常
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="recordsPagination.page"
              v-model:page-size="recordsPagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="filteredRecords.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleRecordsSizeChange"
              @current-change="handleRecordsCurrentChange"
            >
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>

      <!-- 异常处理标签页 -->
      <el-tab-pane label="异常处理" name="exceptions">
        <div class="tab-content">
          <el-table
            :data="filteredExceptions"
            style="width: 100%"
            v-loading="loading"
          >
            <el-table-column prop="exceptionId" label="异常ID" min-width="100"></el-table-column>
            <el-table-column prop="deviceName" label="设备名称" min-width="100"></el-table-column>
            <el-table-column prop="exceptionType" label="异常类型" min-width="100"></el-table-column>
            <el-table-column prop="description" label="异常描述" min-width="150"></el-table-column>
            <el-table-column prop="reportedBy" label="报告人" min-width="80"></el-table-column>
            <el-table-column prop="reportedDate" label="报告日期" min-width="120">
              <template #default="{ row }">
                {{ formatDateTime(row.reportedDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="处理状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="getExceptionStatusType(row.status)">{{ getExceptionStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="priority" label="优先级" min-width="80">
              <template #default="{ row }">
                <el-tag :type="getPriorityType(row.priority)">{{ getPriorityText(row.priority) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="120" fixed="right">
              <template #default="{ row }">
                <el-button
                  size="small"
                  @click="viewException(row)"
                >
                  查看
                </el-button>
                <el-button
                  size="small"
                  type="primary"
                  @click="handleException(row)"
                  :disabled="row.status !== 'pending'"
                >
                  处理
                </el-button>
                <el-button
                  size="small"
                  type="success"
                  @click="completeException(row)"
                  :disabled="row.status !== 'processing'"
                >
                  完成
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="exceptionsPagination.page"
              v-model:page-size="exceptionsPagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="filteredExceptions.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleExceptionsSizeChange"
              @current-change="handleExceptionsCurrentChange"
            >
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>

  <!-- 新建巡检计划对话框 -->
  <el-dialog
    v-model:visible="createPlanDialogVisible"
    title="新建巡检计划"
    width="600px"
    :before-close="handleCreatePlanClose"
  >
    <el-form
      ref="createPlanFormRef"
      :model="createPlanForm"
      label-width="100px"
      :rules="createPlanRules"
    >
      <el-form-item label="计划名称" prop="planName">
        <el-input v-model="createPlanForm.planName" placeholder="请输入计划名称"></el-input>
      </el-form-item>
      <el-form-item label="设备名称" prop="deviceName">
        <el-select v-model="createPlanForm.deviceName" placeholder="请选择设备名称">
          <el-option label="变压器A" value="变压器A"></el-option>
          <el-option label="变压器B" value="变压器B"></el-option>
          <el-option label="开关柜1" value="开关柜1"></el-option>
          <el-option label="开关柜2" value="开关柜2"></el-option>
          <el-option label="电缆线路" value="电缆线路"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="巡检员" prop="inspector">
        <el-input v-model="createPlanForm.inspector" placeholder="请输入巡检员姓名"></el-input>
      </el-form-item>
      <el-form-item label="计划日期" prop="scheduledDate">
        <el-date-picker
          v-model="createPlanForm.scheduledDate"
          type="datetime"
          placeholder="请选择计划日期"
          style="width: 100%"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="巡检内容" prop="content">
        <el-input
          v-model="createPlanForm.content"
          type="textarea"
          :rows="3"
          placeholder="请输入巡检内容"
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCreatePlanClose">取消</el-button>
        <el-button type="primary" @click="submitCreatePlan">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import * as XLSX from 'xlsx'
import dayjs from 'dayjs'

// 导入图标
import {
  Plus, Download, Search, List, Check, Clock, DataAnalysis,
  Edit, Delete, View, Warning, User, Calendar
} from '@element-plus/icons-vue'

// 响应式数据
const activeTab = ref('plans')
const loading = ref(false)
const createPlanDialogVisible = ref(false)

// 筛选条件
const filters = reactive({
  searchText: '',
  planStatus: '',
  dateRange: null
})

// 分页数据
const plansPagination = reactive({
  page: 1,
  pageSize: 20
})

const recordsPagination = reactive({
  page: 1,
  pageSize: 20
})

const exceptionsPagination = reactive({
  page: 1,
  pageSize: 20
})

// 表单引用
const createPlanFormRef = ref(null)

// 表单数据
const createPlanForm = reactive({
  planName: '',
  deviceName: '',
  inspector: '',
  scheduledDate: null,
  content: ''
})

// 表单验证规则
const createPlanRules = {
  planName: [
    { required: true, message: '请输入计划名称', trigger: 'blur' },
    { min: 2, max: 50, message: '计划名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  deviceName: [
    { required: true, message: '请选择设备名称', trigger: 'change' }
  ],
  inspector: [
    { required: true, message: '请输入巡检员姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '巡检员姓名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  scheduledDate: [
    { required: true, message: '请选择计划日期', trigger: 'change' }
  ]
}

// 模拟数据
const mockPlans = ref([])
const mockRecords = ref([])
const mockExceptions = ref([])

// 统计数据
const stats = computed(() => {
  const today = dayjs().startOf('day')
  const monthStart = dayjs().startOf('month')

  const totalPlans = mockPlans.value.length
  const todayCompleted = mockPlans.value.filter(
    plan => plan.status === 'completed' && dayjs(plan.completedDate).isAfter(today)
  ).length

  const pendingExceptions = mockExceptions.value.filter(
    exception => exception.status === 'pending'
  ).length

  const monthPlans = mockPlans.value.filter(
    plan => dayjs(plan.scheduledDate).isAfter(monthStart)
  )
  const monthCompletedPlans = monthPlans.filter(plan => plan.status === 'completed')
  const monthlyCompletionRate = monthPlans.length > 0
    ? Math.round((monthCompletedPlans.length / monthPlans.length) * 100)
    : 0

  return {
    totalPlans,
    todayCompleted,
    pendingExceptions,
    monthlyCompletionRate
  }
})

// 计算过滤后的数据
const filteredPlans = computed(() => {
  let result = [...mockPlans.value]

  // 搜索过滤
  if (filters.searchText) {
    const searchText = filters.searchText.toLowerCase()
    result = result.filter(
      plan =>
        plan.planName.toLowerCase().includes(searchText) ||
        plan.deviceName.toLowerCase().includes(searchText) ||
        plan.inspector.toLowerCase().includes(searchText)
    )
  }

  // 状态过滤
  if (filters.planStatus) {
    result = result.filter(plan => plan.status === filters.planStatus)
  }

  // 日期范围过滤
  if (filters.dateRange && filters.dateRange.length === 2) {
    const startDate = dayjs(filters.dateRange[0]).startOf('day')
    const endDate = dayjs(filters.dateRange[1]).endOf('day')

    result = result.filter(
      plan =>
        dayjs(plan.scheduledDate).isBetween(startDate, endDate, null, '[]')
    )
  }

  return result
})

const filteredRecords = computed(() => {
  let result = [...mockRecords.value]

  // 搜索过滤
  if (filters.searchText) {
    const searchText = filters.searchText.toLowerCase()
    result = result.filter(
      record =>
        record.recordId.toLowerCase().includes(searchText) ||
        record.planName.toLowerCase().includes(searchText) ||
        record.deviceName.toLowerCase().includes(searchText) ||
        record.inspector.toLowerCase().includes(searchText)
    )
  }

  // 状态过滤
  if (filters.planStatus) {
    result = result.filter(record => record.status === filters.planStatus)
  }

  // 日期范围过滤
  if (filters.dateRange && filters.dateRange.length === 2) {
    const startDate = dayjs(filters.dateRange[0]).startOf('day')
    const endDate = dayjs(filters.dateRange[1]).endOf('day')

    result = result.filter(
      record =>
        dayjs(record.inspectionDate).isBetween(startDate, endDate, null, '[]')
    )
  }

  return result
})

const filteredExceptions = computed(() => {
  let result = [...mockExceptions.value]

  // 搜索过滤
  if (filters.searchText) {
    const searchText = filters.searchText.toLowerCase()
    result = result.filter(
      exception =>
        exception.exceptionId.toLowerCase().includes(searchText) ||
        exception.deviceName.toLowerCase().includes(searchText) ||
        exception.exceptionType.toLowerCase().includes(searchText) ||
        exception.reportedBy.toLowerCase().includes(searchText)
    )
  }

  // 日期范围过滤
  if (filters.dateRange && filters.dateRange.length === 2) {
    const startDate = dayjs(filters.dateRange[0]).startOf('day')
    const endDate = dayjs(filters.dateRange[1]).endOf('day')

    result = result.filter(
      exception =>
        dayjs(exception.reportedDate).isBetween(startDate, endDate, null, '[]')
    )
  }

  return result
})

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    'pending': 'warning',
    'in_progress': 'info',
    'completed': 'success',
    'cancelled': 'danger'
  }
  return statusMap[status] || 'default'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending': '待执行',
    'in_progress': '执行中',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return statusMap[status] || status
}

// 获取异常状态类型
const getExceptionStatusType = (status) => {
  const statusMap = {
    'pending': 'warning',
    'processing': 'info',
    'completed': 'success',
    'rejected': 'danger'
  }
  return statusMap[status] || 'default'
}

// 获取异常状态文本
const getExceptionStatusText = (status) => {
  const statusMap = {
    'pending': '待处理',
    'processing': '处理中',
    'completed': '已完成',
    'rejected': '已驳回'
  }
  return statusMap[status] || status
}

// 获取优先级类型
const getPriorityType = (priority) => {
  const priorityMap = {
    'low': 'success',
    'medium': 'warning',
    'high': 'danger',
    'critical': 'danger'
  }
  return priorityMap[priority] || 'default'
}

// 获取优先级文本
const getPriorityText = (priority) => {
  const priorityMap = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'critical': '紧急'
  }
  return priorityMap[priority] || priority
}

// 格式化日期
const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

// 格式化日期时间
const formatDateTime = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

// 生成mock数据
const generateMockData = () => {
  // 生成巡检计划数据
  const planStatuses = ['pending', 'in_progress', 'completed', 'cancelled']
  const deviceNames = ['变压器A', '变压器B', '开关柜1', '开关柜2', '电缆线路']
  const inspectors = ['张三', '李四', '王五', '赵六', '孙七']

  for (let i = 1; i <= 50; i++) {
    const status = planStatuses[Math.floor(Math.random() * planStatuses.length)]
    const scheduledDate = dayjs().subtract(Math.floor(Math.random() * 30), 'day').toDate()

    mockPlans.value.push({
      planId: `PLAN${String(i).padStart(4, '0')}`,
      planName: `设备巡检计划${i}`,
      deviceName: deviceNames[Math.floor(Math.random() * deviceNames.length)],
      inspector: inspectors[Math.floor(Math.random() * inspectors.length)],
      scheduledDate: scheduledDate,
      status: status,
      completionRate: status === 'completed' ? 100 : status === 'in_progress' ? Math.floor(Math.random() * 100) : 0,
      content: `巡检设备运行状态，检查是否有异常情况，记录设备参数。`,
      createdAt: dayjs(scheduledDate).subtract(Math.floor(Math.random() * 7), 'day').toDate(),
      completedDate: status === 'completed' ? dayjs(scheduledDate).add(Math.floor(Math.random() * 24), 'hour').toDate() : null
    })
  }

  // 生成巡检记录数据
  const recordStatuses = ['in_progress', 'completed', 'cancelled']

  for (let i = 1; i <= 80; i++) {
    const plan = mockPlans.value[Math.floor(Math.random() * mockPlans.value.length)]
    const status = recordStatuses[Math.floor(Math.random() * recordStatuses.length)]
    const inspectionDate = dayjs(plan.scheduledDate).add(Math.floor(Math.random() * 48), 'hour').toDate()
    const hasException = Math.random() > 0.7

    mockRecords.value.push({
      recordId: `REC${String(i).padStart(4, '0')}`,
      planId: plan.planId,
      planName: plan.planName,
      deviceName: plan.deviceName,
      inspector: plan.inspector,
      inspectionDate: inspectionDate,
      status: status,
      hasException: hasException,
      parameters: {
        temperature: `${Math.floor(Math.random() * 20) + 40}°C`,
        pressure: `${Math.floor(Math.random() * 10) + 20}MPa`,
        voltage: `${Math.floor(Math.random() * 500) + 10000}V`,
        current: `${Math.floor(Math.random() * 100) + 200}A`
      },
      notes: hasException ? '发现设备异常，需要进一步检查' : '设备运行正常，参数在正常范围内',
      completedDate: status === 'completed' ? dayjs(inspectionDate).add(Math.floor(Math.random() * 4), 'hour').toDate() : null
    })
  }

  // 生成异常处理数据
  const exceptionTypes = ['温度过高', '压力异常', '电压波动', '电流超限', '设备异响']
  const exceptionStatuses = ['pending', 'processing', 'completed', 'rejected']
  const priorities = ['low', 'medium', 'high', 'critical']

  for (let i = 1; i <= 30; i++) {
    const record = mockRecords.value.filter(r => r.hasException)[Math.floor(Math.random() * mockRecords.value.filter(r => r.hasException).length)]
    const status = exceptionStatuses[Math.floor(Math.random() * exceptionStatuses.length)]
    const reportedDate = dayjs(record.inspectionDate).add(Math.floor(Math.random() * 2), 'hour').toDate()
    const priority = priorities[Math.floor(Math.random() * priorities.length)]

    mockExceptions.value.push({
      exceptionId: `EXP${String(i).padStart(4, '0')}`,
      recordId: record.recordId,
      deviceName: record.deviceName,
      exceptionType: exceptionTypes[Math.floor(Math.random() * exceptionTypes.length)],
      description: `${record.deviceName}在巡检中发现${exceptionTypes[Math.floor(Math.random() * exceptionTypes.length)]}异常，需要及时处理。`,
      reportedBy: record.inspector,
      reportedDate: reportedDate,
      status: status,
      priority: priority,
      assignedTo: inspectors[Math.floor(Math.random() * inspectors.length)],
      processingNotes: status === 'processing' || status === 'completed' ? '正在处理设备异常，预计需要2小时完成' : null,
      completedDate: status === 'completed' ? dayjs(reportedDate).add(Math.floor(Math.random() * 8), 'hour').toDate() : null,
      resolution: status === 'completed' ? `${record.deviceName}异常已处理完成，设备恢复正常运行。` : null
    })
  }
}

// 显示新建巡检计划对话框
const showCreatePlanDialog = () => {
  createPlanDialogVisible.value = true
  // 重置表单
  nextTick(() => {
    const createPlanFormRef = ref(null)
    if (createPlanFormRef.value) {
      createPlanFormRef.value.resetFields()
    }
    Object.assign(createPlanForm, {
      planName: '',
      deviceName: '',
      inspector: '',
      scheduledDate: null,
      content: ''
    })
  })
}

// 处理新建巡检计划对话框关闭
const handleCreatePlanClose = () => {
  createPlanDialogVisible.value = false
  // 重置表单
  if (createPlanFormRef.value) {
    createPlanFormRef.value.resetFields()
  }
  Object.assign(createPlanForm, {
    planName: '',
    deviceName: '',
    inspector: '',
    scheduledDate: null,
    content: ''
  })
}

// 提交新建巡检计划
const submitCreatePlan = () => {
  if (!createPlanFormRef.value) return

  createPlanFormRef.value.validate((valid) => {
    if (valid) {
      // 创建新计划
      const newPlan = {
        planId: `PLAN${String(mockPlans.value.length + 1).padStart(4, '0')}`,
        planName: createPlanForm.planName,
        deviceName: createPlanForm.deviceName,
        inspector: createPlanForm.inspector,
        scheduledDate: createPlanForm.scheduledDate,
        status: 'pending',
        completionRate: 0,
        content: createPlanForm.content,
        createdAt: new Date(),
        completedDate: null
      }

      mockPlans.value.unshift(newPlan)
      saveToLocalStorage()

      ElMessage.success('巡检计划创建成功')
      createPlanDialogVisible.value = false

      // 重置表单
      createPlanFormRef.value.resetFields()
      Object.assign(createPlanForm, {
        planName: '',
        deviceName: '',
        inspector: '',
        scheduledDate: null,
        content: ''
      })
    } else {
      ElMessage.error('表单验证失败，请检查输入')
      return false
    }
  })
}

// 编辑计划
const editPlan = (row) => {
  ElMessage.info('编辑功能待实现')
}

// 开始巡检
const startInspection = (row) => {
  ElMessageBox.confirm(`确定要开始执行巡检计划 \"${row.planName}\" 吗？`, '确认开始', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    row.status = 'in_progress'
    row.completionRate = 0
    saveToLocalStorage()
    ElMessage.success('巡检计划已开始执行')
  }).catch(() => {
    ElMessage.info('已取消开始巡检')
  })
}

// 取消计划
const cancelPlan = (row) => {
  ElMessageBox.confirm(`确定要取消巡检计划 \"${row.planName}\" 吗？`, '确认取消', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 'cancelled'
    saveToLocalStorage()
    ElMessage.success('巡检计划已取消')
  }).catch(() => {
    ElMessage.info('已取消取消操作')
  })
}

// 查看记录
const viewRecord = (row) => {
  ElMessage.info('查看记录功能待实现')
}

// 添加异常
const addException = (row) => {
  ElMessage.info('添加异常功能待实现')
}

// 查看异常
const viewException = (row) => {
  ElMessage.info('查看异常功能待实现')
}

// 处理异常
const handleException = (row) => {
  ElMessageBox.prompt('请输入处理备注:', '处理异常', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea'
  }).then(({ value }) => {
    if (!value.trim()) {
      ElMessage.error('处理备注不能为空')
      return
    }

    row.status = 'processing'
    row.processingNotes = value.trim()
    row.assignedTo = '系统管理员'
    saveToLocalStorage()
    ElMessage.success('异常处理已开始')
  }).catch(() => {
    ElMessage.info('已取消处理异常')
  })
}

// 完成异常处理
const completeException = (row) => {
  ElMessageBox.prompt('请输入处理结果:', '完成异常处理', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea'
  }).then(({ value }) => {
    if (!value.trim()) {
      ElMessage.error('处理结果不能为空')
      return
    }

    row.status = 'completed'
    row.resolution = value.trim()
    row.completedDate = new Date()
    saveToLocalStorage()
    ElMessage.success('异常处理已完成')
  }).catch(() => {
    ElMessage.info('已取消完成异常处理')
  })
}

// 导出所有数据
const exportAllData = () => {
  const data = {
    '巡检计划': mockPlans.value.map(plan => ({
      '计划ID': plan.planId,
      '计划名称': plan.planName,
      '设备名称': plan.deviceName,
      '巡检员': plan.inspector,
      '计划日期': formatDate(plan.scheduledDate),
      '状态': getStatusText(plan.status),
      '完成率': `${plan.completionRate}%`,
      '巡检内容': plan.content,
      '创建日期': formatDate(plan.createdAt),
      '完成日期': plan.completedDate ? formatDate(plan.completedDate) : ''
    })),
    '巡检记录': mockRecords.value.map(record => ({
      '记录ID': record.recordId,
      '计划ID': record.planId,
      '计划名称': record.planName,
      '设备名称': record.deviceName,
      '巡检员': record.inspector,
      '巡检日期': formatDateTime(record.inspectionDate),
      '状态': getStatusText(record.status),
      '是否异常': record.hasException ? '是' : '否',
      '温度': record.parameters.temperature,
      '压力': record.parameters.pressure,
      '电压': record.parameters.voltage,
      '电流': record.parameters.current,
      '备注': record.notes,
      '完成日期': record.completedDate ? formatDateTime(record.completedDate) : ''
    })),
    '异常处理': mockExceptions.value.map(exception => ({
      '异常ID': exception.exceptionId,
      '记录ID': exception.recordId,
      '设备名称': exception.deviceName,
      '异常类型': exception.exceptionType,
      '异常描述': exception.description,
      '报告人': exception.reportedBy,
      '报告日期': formatDateTime(exception.reportedDate),
      '处理状态': getExceptionStatusText(exception.status),
      '优先级': getPriorityText(exception.priority),
      '负责人': exception.assignedTo,
      '处理备注': exception.processingNotes || '',
      '完成日期': exception.completedDate ? formatDateTime(exception.completedDate) : '',
      '处理结果': exception.resolution || ''
    }))
  }

  // 创建工作簿
  const wb = XLSX.utils.book_new()

  // 为每个数据类型创建工作表
  Object.keys(data).forEach(sheetName => {
    const ws = XLSX.utils.json_to_sheet(data[sheetName])
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
  })

  // 导出Excel文件
  XLSX.writeFile(wb, `电力设备巡检管理数据_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`)
  ElMessage.success('数据导出成功')
}

// 从本地存储加载数据
const loadFromLocalStorage = () => {
  const savedPlans = localStorage.getItem('inspection_plans')
  const savedRecords = localStorage.getItem('inspection_records')
  const savedExceptions = localStorage.getItem('inspection_exceptions')

  if (savedPlans) {
    mockPlans.value = JSON.parse(savedPlans)
  }

  if (savedRecords) {
    mockRecords.value = JSON.parse(savedRecords)
  }

  if (savedExceptions) {
    mockExceptions.value = JSON.parse(savedExceptions)
  }

  // 如果没有数据，生成mock数据
  if (!savedPlans || !savedRecords || !savedExceptions) {
    generateMockData()
    saveToLocalStorage()
  }
}

// 保存数据到本地存储
const saveToLocalStorage = () => {
  localStorage.setItem('inspection_plans', JSON.stringify(mockPlans.value))
  localStorage.setItem('inspection_records', JSON.stringify(mockRecords.value))
  localStorage.setItem('inspection_exceptions', JSON.stringify(mockExceptions.value))
}

// 图表ref
const completionRateChart = ref(null)
const deviceStatusChart = ref(null)

// 初始化图表
const initCharts = () => {
  // 巡检完成率趋势图
  if (!completionRateChart.value) return

  const completionRateChartInstance = echarts.init(completionRateChart.value)

  // 生成最近30天的日期
  const dates = []
  const completionRates = []

  for (let i = 29; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day')
    dates.push(date.format('MM-DD'))

    // 计算当天的完成率
    const dayPlans = mockPlans.value.filter(
      plan => dayjs(plan.scheduledDate).format('YYYY-MM-DD') === date.format('YYYY-MM-DD')
    )

    const dayCompletedPlans = dayPlans.filter(plan => plan.status === 'completed')

    const completionRate = dayPlans.length > 0
      ? Math.round((dayCompletedPlans.length / dayPlans.length) * 100)
      : 0

    completionRates.push(completionRate)
  }

  const completionRateOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        interval: Math.floor(dates.length / 7) // 只显示每周的日期
      }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '完成率',
        type: 'line',
        smooth: true,
        data: completionRates,
        itemStyle: {
          color: '#67C23A'
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        }
      }
    ]
  }

  completionRateChartInstance.setOption(completionRateOption)

  // 设备状态分布图
  if (!deviceStatusChart.value) return

  const deviceStatusChartInstance = echarts.init(deviceStatusChart.value)

  // 计算设备状态分布
  const statusCounts = {
    '正常': mockRecords.value.filter(record => !record.hasException).length,
    '异常': mockRecords.value.filter(record => record.hasException).length,
    '待检': mockPlans.value.filter(plan => plan.status === 'pending').length,
    '检修中': mockExceptions.value.filter(exception => exception.status === 'processing').length
  }

  const deviceStatusOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: Object.keys(statusCounts)
    },
    series: [
      {
        name: '设备状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: Object.entries(statusCounts).map(([name, value]) => ({
          value,
          name
        })),
        color: [
          '#67C23A', // 正常 - 绿色
          '#F56C6C', // 异常 - 红色
          '#E6A23C', // 待检 - 黄色
          '#909399'  // 检修中 - 灰色
        ]
      }
    ]
  }

  deviceStatusChartInstance.setOption(deviceStatusOption)

  // 响应式调整图表
  window.addEventListener('resize', () => {
    completionRateChartInstance.resize()
    deviceStatusChartInstance.resize()
  })
}

// 分页处理函数
const handlePlansSizeChange = (val) => {
  plansPagination.pageSize = val
  plansPagination.page = 1
}

const handlePlansCurrentChange = (val) => {
  plansPagination.page = val
}

const handleRecordsSizeChange = (val) => {
  recordsPagination.pageSize = val
  recordsPagination.page = 1
}

const handleRecordsCurrentChange = (val) => {
  recordsPagination.page = val
}

const handleExceptionsSizeChange = (val) => {
  exceptionsPagination.pageSize = val
  exceptionsPagination.page = 1
}

const handleExceptionsCurrentChange = (val) => {
  exceptionsPagination.page = val
}

// 页面挂载时初始化
onMounted(() => {
  loadFromLocalStorage()

  // 延迟初始化图表，确保DOM已经渲染
  setTimeout(() => {
    initCharts()
  }, 100)
})
</script>

<style scoped>
.inspection-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.page-header h1 {
  color: white;
  font-size: 28px;
  margin: 0;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.header-actions .el-button {
  border-radius: 8px;
  font-weight: 500;
}

.stats-cards {
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 28px;
  color: white;
}

.stat-icon.success {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.info {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin: 0 0 8px 0;
  font-weight: 400;
}

.stat-value {
  font-size: 28px;
  color: #303133;
  margin: 0;
  font-weight: 600;
}

.charts-section {
  margin-bottom: 24px;
}

.chart-card {
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: 100%;
}

.chart-card h3 {
  font-size: 18px;
  color: #303133;
  margin: 0 0 20px 0;
  font-weight: 500;
}

.chart-container {
  width: 100%;
  height: 300px;
}

.filter-section {
  display: flex;
  align-items: center;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
}

.inspection-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.inspection-tabs .el-tabs__header {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-bottom: 2px solid #e4e7ed;
  padding: 0 20px;
}

.inspection-tabs .el-tabs__nav-wrap {
  margin: 0;
}

.inspection-tabs .el-tabs__item {
  margin-right: 30px;
  padding: 16px 0;
  font-size: 16px;
  color: #606266;
  font-weight: 500;
  transition: all 0.3s ease;
}

.inspection-tabs .el-tabs__item:hover {
  color: #667eea;
}

.inspection-tabs .el-tabs__item.is-active {
  color: #667eea;
  font-weight: 600;
}

.inspection-tabs .el-tabs__active-bar {
  background: #667eea;
  height: 3px;
}

.tab-content {
  padding: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .filter-section {
    flex-wrap: wrap;
    gap: 10px;
  }

  .filter-section .el-input,
  .filter-section .el-select,
  .filter-section .el-date-picker {
    width: 100% !important;
    margin-right: 0 !important;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
  }

  .stat-icon {
    margin-right: 0;
    margin-bottom: 12px;
  }

  .inspection-tabs .el-tabs__header {
    padding: 0 10px;
  }

  .inspection-tabs .el-tabs__item {
    margin-right: 15px;
    padding: 12px 0;
    font-size: 14px;
  }
}
</style>
