import { mockDashboardData, mockAnalysisData, mockAlarmData, mockTopologyData } from './mockData'

// 模拟API延迟
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟API请求
export const api = {
  // 获取数据看板数据
  async getDashboardData(params) {
    await delay(300 + Math.random() * 200)
    return {
      code: 200,
      data: mockDashboardData(params),
      message: 'success'
    }
  },

  // 获取统计分析数据
  async getAnalysisData(params) {
    await delay(400 + Math.random() * 300)
    return {
      code: 200,
      data: mockAnalysisData(params),
      message: 'success'
    }
  },

  // 获取告警数据
  async getAlarmData(params) {
    await delay(200 + Math.random() * 200)
    return {
      code: 200,
      data: mockAlarmData(params),
      message: 'success'
    }
  },

  // 获取拓扑数据
  async getTopologyData(params) {
    await delay(300 + Math.random() * 200)
    return {
      code: 200,
      data: mockTopologyData(params),
      message: 'success'
    }
  },

  // 处理告警
  async handleAlarm(params) {
    await delay(100 + Math.random() * 100)
    return {
      code: 200,
      data: null,
      message: '处理成功'
    }
  },

  // 导出数据
  async exportData(params) {
    await delay(500 + Math.random() * 300)
    return {
      code: 200,
      data: { fileUrl: 'mock_file_url' },
      message: '导出成功'
    }
  }
}
