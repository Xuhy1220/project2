import { ref, onMounted, watch, useKeepAlive } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../mock'
import dayjs from 'dayjs'

export const useAnalysis = () => {
  const { restoreState, saveState } = useKeepAlive()

  // 状态管理
  const loading = ref(false)
  const analysisData = ref(null)
  const filterOptions = ref({
    region: '全部',
    industry: '全部',
    startDate: dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
    endDate: dayjs().format('YYYY-MM-DD')
  })
  const pagination = ref({
    currentPage: 1,
    pageSize: 20,
    total: 0
  })

  // 从缓存恢复状态
  const restoreFromCache = () => {
    const savedState = restoreState('analysis')
    if (savedState) {
      filterOptions.value = savedState.filterOptions || filterOptions.value
      pagination.value = savedState.pagination || pagination.value
    }
  }

  // 保存状态到缓存
  const saveToCache = () => {
    saveState('analysis', {
      filterOptions: filterOptions.value,
      pagination: pagination.value
    })
  }

  // 获取统计分析数据
  const fetchAnalysisData = async (params = {}) => {
    loading.value = true

    try {
      const response = await api.getAnalysisData(params)
      if (response.code === 200) {
        analysisData.value = response.data
        pagination.value.total = response.data.detailData.total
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
    fetchAnalysisData({
      ...filterOptions.value,
      page: pagination.value.currentPage,
      pageSize: pagination.value.pageSize
    })
  }

  // 导出数据
  const exportData = async () => {
    loading.value = true

    try {
      const response = await api.exportData(filterOptions.value)
      if (response.code === 200) {
        ElMessage.success('导出成功')
        // 模拟下载
        const link = document.createElement('a')
        link.href = response.data.fileUrl
        link.download = `用电数据统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
        link.click()
      } else {
        ElMessage.error('导出失败：' + response.message)
      }
    } catch (error) {
      ElMessage.error('导出失败：' + error.message)
    } finally {
      loading.value = false
    }
  }

  // 分页变化
  const handlePageChange = (page, pageSize) => {
    pagination.value.currentPage = page
    pagination.value.pageSize = pageSize
    refreshData()
  }

  // 筛选条件变化时重新获取数据
  watch(
    filterOptions,
    (newOptions) => {
      pagination.value.currentPage = 1
      fetchAnalysisData({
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
    fetchAnalysisData({
      ...filterOptions.value,
      page: pagination.value.currentPage,
      pageSize: pagination.value.pageSize
    })
  })

  return {
    loading,
    analysisData,
    filterOptions,
    pagination,
    refreshData,
    exportData,
    handlePageChange
  }
}