<template>
  <div class="pie-chart">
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
  nameField: {
    type: String,
    required: true,
    default: 'name'
  },
  valueField: {
    type: String,
    required: true,
    default: 'value'
  },
  title: {
    type: String,
    required: false,
    default: ''
  },
  radius: {
    type: [String, Array],
    required: false,
    default: ['40%', '70%']
  },
  colors: {
    type: Array,
    required: false,
    default: () => [
      '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe',
      '#43e97b', '#fa709a', '#fee140', '#30cfd0', '#330867'
    ]
  },
  showLegend: {
    type: Boolean,
    required: false,
    default: true
  },
  legendPosition: {
    type: String,
    required: false,
    default: 'right'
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
  if (!chartInstance.value || !props.data || !Array.isArray(props.data) || props.data.length === 0) return

  // 处理数据
  const chartData = props.data.map(item => ({
    name: item[props.nameField],
    value: item[props.valueField],
    proportion: item.proportion !== undefined ? item.proportion :
      (item[props.valueField] / props.data.reduce((sum, item) => sum + item[props.valueField], 0)) * 100
  }))

  // 图表配置项
  const option = {
    // 标题
    title: props.title
      ? {
          text: props.title,
          left: 'center',
          top: '5%',
          textStyle: {
            fontSize: 14,
            fontWeight: 500,
            color: '#334155'
          }
        }
      : false,

    // 图例
    legend: props.showLegend
      ? {
          orient: props.legendPosition === 'right' || props.legendPosition === 'left' ? 'vertical' : 'horizontal',
          left: props.legendPosition === 'left' ? 'left' : (props.legendPosition === 'right' ? 'right' : 'center'),
          top: props.legendPosition === 'top' ? 'top' : (props.legendPosition === 'bottom' ? 'bottom' : 'center'),
          textStyle: {
            color: '#64748b',
            fontSize: 12
          },
          // 处理图例与饼图的间距
          padding: props.legendPosition === 'right' ? [0, 10, 0, 30] : 10
        }
      : false,

    // 网格（用于调整图表位置）
    grid: {
      left: props.legendPosition === 'left' ? '30%' : '5%',
      right: props.legendPosition === 'right' ? '30%' : '5%',
      top: '20%',
      bottom: '10%',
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
      },
      // 调整工具栏位置，避免与图例重叠
      right: props.legendPosition === 'right' ? '25%' : '10px'
    },

    // 提示框
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      textStyle: {
        color: '#334155'
      },
      extraCssText: 'box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12); border-radius: 4px;',
      formatter: (params) => {
        return `
          <div style="padding: 8px; min-width: 150px;">
            <div style="font-weight: 500; margin-bottom: 6px; color: ${params.color};">
              ${params.name}
            </div>
            <div style="color: #64748b; margin-bottom: 2px;">
              数值: ${params.value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div style="color: #64748b;">
              占比: ${params.percent.toFixed(2)}%
            </div>
          </div>
        `
      }
    },

    // 颜色配置
    color: props.colors,

    // 系列
    series: [
      {
        name: props.title || props.nameField,
        type: 'pie',
        radius: props.radius,
        center: ['50%', '60%'],
        data: chartData,
        // 饼图样式
        itemStyle: {
          borderRadius: 4,
          borderColor: '#ffffff',
          borderWidth: 2
        },
        // 标签样式
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}: {d}%',
          color: '#64748b',
          fontSize: 12,
          // 标签与饼图的距离
          distance: 10
        },
        // 标签线样式
        labelLine: {
          show: true,
          lineStyle: {
            color: '#cbd5e1',
            width: 1
          },
          // 标签线长度
          length: 20,
          length2: 15
        },
        // 强调效果
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          },
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 500
          }
        },
        // 数据排序
        sort: (a, b) => b.value - a.value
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
.pie-chart {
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