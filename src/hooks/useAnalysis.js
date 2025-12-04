import { ref, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../mock'

export const useAnalysis = () => {
  // 状态管理
  const loading = ref(false)
  const analysisData = ref({
    trendAnalysis: {
      dailyUsage: [],
      monthlyComparison: []
    },
    industryAnalysis: {
      industryUsage: [],
      industryGrowth: []
    },
    regionAnalysis: {
      regionUsage: [],
      regionRanking: []
    },
    detailedData: {
      dailyDetails: [],
      monthlyDetails: []
    }
  })
  
  const filterOptions = ref({
    region: '全部',
    timeRange: 'month'
  })

  // 从缓存恢复状态（使用localStorage）
  const restoreFromCache = () => {
    try {
      const savedState = localStorage.getItem('analysisState');
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        filterOptions.value = parsedState.filterOptions || filterOptions.value;
      }
    } catch (error) {
      console.warn('Failed to restore analysis state from cache:', error);
    }
  };

  // 保存状态到缓存（使用localStorage）
  const saveToCache = () => {
    try {
      localStorage.setItem('analysisState', JSON.stringify({
        filterOptions: filterOptions.value
      }));
    } catch (error) {
      console.warn('Failed to save analysis state to cache:', error);
    }
  };

  // 获取统计分析数据
  const fetchAnalysisData = async (params = {}) => {
    loading.value = true;

    try {
      const response = await api.getAnalysisData(params);
      if (response.code === 200) {
        analysisData.value = response.data;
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
    fetchAnalysisData(filterOptions.value);
  };

  // 筛选条件变化时重新获取数据
  watch(
    filterOptions,
    (newOptions) => {
      fetchAnalysisData(newOptions);
    },
    { deep: true }
  );

  // 组件挂载时获取数据
  onMounted(() => {
    restoreFromCache();
    fetchAnalysisData(filterOptions.value);
  });

  return {
    loading,
    analysisData,
    filterOptions,
    refreshData,
    fetchAnalysisData
  };
};
