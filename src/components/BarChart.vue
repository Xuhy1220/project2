<template>
  <div class="bar-chart">
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// Props定义
const props = defineProps({
  data: {
    type: Array,
    required: true,
    default: () => []
  },
  xField: {
    type: String,
    required: true,
    default: 'date'
  },
  yField: {
    type: String,
    required: true,
    default: 'value'
  },
  title: {
    type: String,
    required: false,
    default: ''
  },
  xName: {
    type: String,
    required: false,
    default: ''
  },
  yName: {
    type: String,
    required: false,
    default: ''
  },
  color: {
    type: String,
    required: false,
    default: '#667eea'
  },
  barWidth: {
    type: [Number, String],
    required: false,
    default: '50%'
  },
  showLabel: {
    type: Boolean,
    required: false,
    default: true
  },
  labelPosition: {
    type: String,
    required: false,
    default: 'top',
    validator: (value) => {
      return ['top', 'bottom', 'inside', 'outside'].includes(value)
    }
  },
  stack: {
    type: [Boolean, String],
    required: false,
    default: false
  }
})

// 响应式引用
const chartRef = ref(null)
const chartInstance = ref(null)

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  // 销毁已存在的图表实例
  if (chartInstance.value) {
    chartInstance.value.dispose()
  }

  // 创建新的图表实例
  chartInstance.value = echarts.init(chartRef.value)

  // 监听窗口大小变化，自动调整图表
  const handleResize = () => {
    chartInstance.value?.resize()
  }

  window.addEventListener('resize', handleResize)

  // 组件卸载时清除事件监听
  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })

  // 渲染图表
  renderChart()
}

// 渲染图表
const renderChart = () => {
  if (!chartInstance.value || !props.data || props.data.length === 0) return

  // 处理数据
  const xData = props.data.map(item => item[props.xField])
  const yData = props.data.map(item => item[props.yField])

  // 图表配置项
  const option = {
    // 标题
    title: props.title
      ? {
          text: props.title,
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 500,
            color: '#334155'
          }
        }
      : false,

    // 图例
    legend: false,

    // 网格
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: props.title ? '15%' : '5%',
      containLabel: true
    },

    // 工具栏
    toolbox: {
      show: true,
      orient: 'vertical',
      left: 'right',
      top: 'center',
      feature: {
        dataView: { readOnly: false },
        saveAsImage: {},
        restore: {}
      },
      iconStyle: {
        borderColor: '#64748b'
      }
    },

    // 提示框
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      textStyle: {
        color: '#334155'
      },
      extraCssText: 'box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12); border-radius: 4px;',
      formatter: (params) => {
        const param = params[0]
        return `
          <div style="padding: 8px;">
            <div style="font-weight: 500; margin-bottom: 4px; color: ${props.color};">
              ${param.axisValue}
            </div>
            <div style="color: #64748b;">
              ${props.yName ? props.yName + ': ' : ''}${param.value.toFixed(2)}
            </div>
          </div>
        `
      }
    },

    // X轴
    xAxis: {
      type: 'category',
      data: xData,
      axisLine: {
        lineStyle: {
          color: '#cbd5e1'
        }
      },
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        // 处理长标签的旋转
        rotate: xData.length > 8 ? 45 : 0,
        margin: 10
      },
      splitLine: {
        show: false
      },
      name: props.xName,
      nameTextStyle: {
        color: '#64748b',
        fontSize: 12
      }
    },

    // Y轴
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: '#cbd5e1'
        }
      },
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        formatter: (value) => {
          // 根据数值大小自动格式化单位
          if (value >= 1000000) {
            return (value / 1000000).toFixed(2) + 'M'
          } else if (value >= 1000) {
            return (value / 1000).toFixed(2) + 'K'
          }
          return value.toFixed(2)
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#f1f5f9',
          type: 'dashed'
        }
      },
      name: props.yName,
      nameTextStyle: {
        color: '#64748b',
        fontSize: 12
      }
    },

    // 系列
    series: [
      {
        name: props.yName || props.yField,
        type: 'bar',
        barWidth: props.barWidth,
        stack: props.stack === true ? 'stack' : (props.stack || ''),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: props.color },
            { offset: 1, color: props.color + '60' }
          ]),
          borderRadius: [4, 4, 0, 0] // 顶部圆角，底部直角
        },
        label: props.showLabel
          ? {
              show: true,
              position: props.labelPosition,
              color: props.labelPosition === 'inside' ? '#ffffff' : '#64748b',
              fontSize: 12,
              formatter: '{c}'
            }
          : false,
        data: yData,
        // 强调效果
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: props.color + 'E0' },
              { offset: 1, color: props.color + '80' }
            ])
          }
        }
      }
    ]
  }

  // 设置图表配置项
  chartInstance.value.setOption(option)
}

// 监听数据变化，重新渲染图表
watch(
  () => props.data,
  () => {
    renderChart()
  },
  { deep: true }
)

// 组件挂载时初始化图表
onMounted(() => {
  initChart()
})

// 组件卸载时销毁图表实例
onUnmounted(() => {
  if (chartInstance.value) {
    chartInstance.value.dispose()
    chartInstance.value = null
  }
})
</script>

<style lang="scss" scoped>
.bar-chart {
  width: 100%;
  height: 100%;
}

.chart-container {
  width: 100%;
  height: 300px;

  // 响应式调整
  @media (max-width: 768px) {
    height: 250px;
  }

  @media (max-width: 480px) {
    height: 200px;
  }
}
</style>