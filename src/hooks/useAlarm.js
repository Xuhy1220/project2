import { ref, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../mock'

export const useAlarm = () => {
  // 状态管理
  const alarmData = ref({
    stats: {
      critical: 0,
      important: 0,
      normal: 0,
      resolved: 0
    },
    alarms: [],
    total: 0
  })
    try {
      const savedState = localStorage.getItem('alarmState');
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        filterOptions.value = parsedState.filterOptions || filterOptions.value;
      }
    } catch (error) {
      console.warn('Failed to restore alarm state from cache:', error);
    }
  };

  // 保存状态到缓存（使用localStorage）
  const saveToCache = () => {
    try {
      localStorage.setItem('alarmState', JSON.stringify({
        filterOptions: filterOptions.value
      }));
    } catch (error) {
      console.warn('Failed to save alarm state to cache:', error);
    }
  };

  // 获取告警数据
  const fetchAlarmData = async (params = {}) => {
    loading.value = true;

    try {
      const response = await api.getAlarmData(params);
      if (response.code === 200) {
        alarmData.value = response.data;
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
    fetchAlarmData(filterOptions.value);
  };

  // 处理告警
  const handleAlarm = async (alarmId, action) => {
    try {
      const response = await api.handleAlarm(alarmId, action);
      if (response.code === 200) {
        ElMessage.success(action === 'acknowledge' ? '告警已确认' : '告警已处理');
        fetchAlarmData(filterOptions.value);
      } else {
        ElMessage.error('操作失败：' + response.message);
      }
    } catch (error) {
      ElMessage.error('操作失败：' + error.message);
    }
  };

  // 筛选条件变化时重新获取数据
  watch(
    filterOptions,
    (newOptions) => {
      fetchAlarmData(newOptions);
    },
    { deep: true }
  );

  // 组件挂载时获取数据
  onMounted(() => {
    restoreFromCache();
    fetchAlarmData(filterOptions.value);
  });

  return {
    loading,
    alarmData,
    filterOptions,
    refreshData,
    handleAlarm,
    fetchAlarmData
  };
};
