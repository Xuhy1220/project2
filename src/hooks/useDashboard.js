import { ref, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../mock'

export const useDashboard = () => {
  // 状态管理
  const dashboardData = ref({
    metrics: {
      totalUsage: { value: 0, unit: '万千瓦时', growth: 0 },
      peakDemand: { value: 0, unit: '万千瓦', growth: 0 },
      trend: { value: 0, unit: '%', growth: 0 },
      ranking: { value: 0, unit: '名', growth: 0 }
    },
    charts: {
      monthlyTrend: [],
      regionDistribution: [],
      dailyLoad: [],
      typeDistribution: []
    },
    tables: {
      regionRanking: []
    }
  })
  };

  // 保存状态到缓存（使用localStorage）
  const saveToCache = () => {
    try {
      localStorage.setItem('dashboardState', JSON.stringify({
        filterOptions: filterOptions.value
      }));
    } catch (error) {
      console.warn('Failed to save dashboard state to cache:', error);
    }
  };

  // 获取数据看板数据
  const fetchDashboardData = async (params = {}) => {
    loading.value = true;

    try {
      const response = await api.getDashboardData(params);
      if (response.code === 200) {
        dashboardData.value = response.data;
        saveToCache();
      } else {
        ElMessage.error('获取数据失败：' + response.message);
      }
    } catch (error) {
      ElMessage.error('获取数据失败：' + error.message);
    } finally {
      loading.value = false;
    }
  };

  // 刷新数据
  const refreshData = () => {
    fetchDashboardData(filterOptions.value);
  };

  // 筛选条件变化时重新获取数据
  watch(
    filterOptions,
    (newOptions) => {
      fetchDashboardData(newOptions);
    },
    { deep: true }
  );

  // 组件挂载时获取数据
  onMounted(() => {
    restoreFromCache();
    fetchDashboardData(filterOptions.value);
  });

  return {
    loading,
    dashboardData,
    filterOptions,
    refreshData,
    fetchDashboardData
  };
};
