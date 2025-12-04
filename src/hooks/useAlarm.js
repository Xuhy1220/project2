import { ref, onMounted, watch, useKeepAlive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../mock'
import dayjs from 'dayjs'

export const useAlarm = () => {
  const { restoreState, saveState } = useKeepAlive()

  // 状态管理
  const loading = ref(false)
  const alarmData = ref(null)
  const filterOptions = ref({
    region: '全部',
    status: '全部',
    level: '全部',
    startTime: null,
    endTime: null
  })
  const pagination = ref({
    currentPage: 1,
    pageSize: 20,
    total: 0
  })
  const selectedAlarms = ref([])
  const dialogVisible = ref(false)
  const currentAlarm = ref(null)

  // 从缓存恢复状态
  const restoreFromCache = () => {
    const savedState = restoreState('alarm')
    if (savedState) {
      filterOptions.value = savedState.filterOptions || filterOptions.value
      pagination.value = savedState.pagination || pagination.value
    }
  }

  // 保存状态到缓存
  const saveToCache = () => {
    saveState('alarm', {
      filterOptions: filterOptions.value,
      pagination: pagination.value
    })
  }

  // 获取告警数据
  const fetchAlarmData = async (params = {}) => {
    loading.value = true

    try {
      const response = await api.getAlarmData(params)
      if (response.code === 200) {
        alarmData.value = response.data
        pagination.value.total = response.data.total
        saveToCache()
      } else {
        ElMessage.error('获取数据失败：' + response.message)
      }
    } catch (error) {
      ElMessage.error('获取数据失败：' + error.message)
    } finally {
      loading.value = false
    }
  }

  // 刷新数据
  const refreshData = () => {
    fetchAlarmData({
      ...filterOptions.value,
      page: pagination.value.currentPage,
      pageSize: pagination.value.pageSize
    })
  }

  // 处理告警
  const handleAlarm = async (alarmId, status = '已处理') => {
    try {
      const response = await api.handleAlarm({ id: alarmId, status })
      if (response.code === 200) {
        ElMessage.success('处理成功')
        refreshData()
      } else {
        ElMessage.error('处理失败：' + response.message)
      }
    } catch (error) {
      ElMessage.error('处理失败：' + error.message)
    }
  }

  // 批量处理告警
  const batchHandleAlarms = async (status = '已处理') => {
    if (selectedAlarms.value.length === 0) {
      ElMessage.warning('请选择要处理的告警')
      return
    }

    try {
      await ElMessageBox.confirm(
        `确定要将选中的 ${selectedAlarms.value.length} 条告警标记为${status}吗？`,
        '确认操作',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )

      // 模拟批量处理
      for (const alarmId of selectedAlarms.value) {
        await api.handleAlarm({ id: alarmId, status })
      }

      ElMessage.success(`批量处理成功，${selectedAlarms.value.length} 条告警已更新`)
      selectedAlarms.value = []
      refreshData()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('批量处理失败：' + error.message)
      }
    }
  }

  // 查看告警详情
  const viewAlarmDetail = (alarm) => {
    currentAlarm.value = alarm
    dialogVisible.value = true
  }

  // 关闭详情弹窗
  const closeDialog = () => {
    dialogVisible.value = false
    currentAlarm.value = null
  }

  // 分页变化
  const handlePageChange = (page, pageSize) => {
    pagination.value.currentPage = page
    pagination.value.pageSize = pageSize
    refreshData()
  }

  // 选中项变化
  const handleSelectionChange = (selection) => {
    selectedAlarms.value = selection.map(item => item.id)
  }

  // 筛选条件变化时重新获取数据
  watch(
    filterOptions,
    (newOptions) => {
      pagination.value.currentPage = 1
      fetchAlarmData({
        ...newOptions,
        page: 1,
        pageSize: pagination.value.pageSize
      })
    },
    { deep: true }
  )

  // 组件挂载时获取数据
  onMounted(() => {
    restoreFromCache()
    fetchAlarmData({
      ...filterOptions.value,
      page: pagination.value.currentPage,
      pageSize: pagination.value.pageSize
    })
  })

  return {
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
  }
}