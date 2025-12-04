import { ref, onMounted, watch, useKeepAlive } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../mock'

export const useDashboard = () => {
  const { restoreState, saveState } = useKeepAlive()

  // 状态管理
  const loading = ref(false)
  const dashboardData = ref(null)
  const filterOptions = ref({
    region: '全部'
  })

  // 从缓存恢复状态
  const restoreFromCache = () => {
    const savedState = restoreState('dashboard')
    if (savedState) {
      filterOptions.value = savedState.filterOptions || filterOptions.value
    }
  }

  // 保存状态到缓存
  const saveToCache = () => {
    saveState('dashboard', {
      filterOptions: filterOptions.value
    })
  }

  // 获取数据看板数据
  const fetchDashboardData = async (params = {}) => {
    loading.value = true

    try {
      const response = await api.getDashboardData(params)
      if (response.code === 200) {
        dashboardData.value = response.data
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
    fetchDashboardData(filterOptions.value)
  }

  // 筛选条件变化时重新获取数据
  watch(
    filterOptions,
    (newOptions) => {
      fetchDashboardData(newOptions)
    },
    { deep: true }
  )

  // 组件挂载时获取数据
  onMounted(() => {
    restoreFromCache()
    fetchDashboardData(filterOptions.value)
  })

  return {
    loading,
    dashboardData,
    filterOptions,
    refreshData,
    fetchDashboardData
  }
}