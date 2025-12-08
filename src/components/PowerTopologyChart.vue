<template>
  <div class="topology-chart">
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// Props定义
const props = defineProps({
  data: {
    type: Object,
    required: true,
    default: () => ({ nodes: [], links: [] })
  }
})

// 事件定义
const emit = defineEmits(['node-click', 'node-dblclick'])

// 响应式引用
const chartRef = ref(null)
const chartInstance = ref(null)
const originalData = ref({ nodes: [], links: [] })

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

  // 设置图表事件监听
  setChartEventListeners()

  // 渲染图表
  renderChart()
}

// 设置图表事件监听
const setChartEventListeners = () => {
  if (!chartInstance.value) return

  // 点击事件
  chartInstance.value.on('click', (params) => {
    if (params.dataType === 'node') {
      emit('node-click', params.data)
    }
  })

  // 双击事件
  chartInstance.value.on('dblclick', (params) => {
    if (params.dataType === 'node') {
      emit('node-dblclick', params.data)
    }
  })
}

// 渲染图表
const renderChart = () => {
  if (!chartInstance.value) return

  // 保存原始数据
  originalData.value = JSON.parse(JSON.stringify(props.data))

  // 处理数据，添加样式配置
  const chartData = processChartData(props.data)

  // 图表配置项
  const option = {
    // 标题
    title: {
      text: '电力设备拓扑关系图',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 500,
        color: '#334155'
      }
    },

    // 图例
    legend: [
      {
        data: [
          { name: '变电站', icon: 'pin' },
          { name: '变压器', icon: 'rect' },
          { name: '输电线路', icon: 'roundRect' }
        ],
        left: 'left',
        top: 'bottom'
      },
      {
        data: [
          { name: '正常', itemStyle: { color: '#67C23A' } },
          { name: '重载', itemStyle: { color: '#E6A23C' } },
          { name: '过载', itemStyle: { color: '#F56C6C' } }
        ],
        right: 'left',
        top: 'bottom'
      }
    ],

    // 网格
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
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
        restore: {},
        zoom: {},
        move: {}
      },
      iconStyle: {
        borderColor: '#64748b'
      }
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
        if (params.dataType === 'node') {
          const node = params.data
          const statusLabel = getStatusLabel(node.status)
          const typeLabel = getTypeLabel(node.type)

          let tooltip = `
            <div style="padding: 8px; min-width: 200px;">
              <div style="font-weight: 500; margin-bottom: 4px; color: ${node.itemStyle.color};">
                ${node.name}
              </div>
              <div style="color: #64748b; margin-bottom: 2px;">
                类型：${typeLabel}
              </div>
              <div style="color: #64748b; margin-bottom: 2px;">
                状态：<span style="color: ${node.itemStyle.color};">${statusLabel}</span>
              </div>
          `

          if (node.capacity) {
            tooltip += `
              <div style="color: #64748b; margin-bottom: 2px;">
                额定容量：${node.capacity} MVA
              </div>
            `
          }

          if (node.load) {
            tooltip += `
              <div style="color: #64748b; margin-bottom: 2px;">
                当前负载：${node.load}%
              </div>
            `
          }

          if (node.voltage) {
            tooltip += `
              <div style="color: #64748b; margin-bottom: 2px;">
                电压等级：${node.voltage} kV
              </div>
            `
          }

          tooltip += `</div>`
          return tooltip
        } else if (params.dataType === 'edge') {
          return `
            <div style="padding: 8px;">
              <div style="font-weight: 500; margin-bottom: 4px;">
                输电线路
              </div>
              <div style="color: #64748b;">
                ${params.data.source} → ${params.data.target}
              </div>
            </div>
          `
        }
      }
    },

    // 系列
    series: [
      {
        type: 'graph',
        layout: 'force',
        data: chartData.nodes,
        links: chartData.links,
        roam: true,
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          fontSize: 12,
          color: '#334155'
        },
        emphasis: {
          focus: 'adjacency',
          label: {
            fontSize: 14,
            fontWeight: 'bold'
          },
          lineStyle: {
            width: 3
          }
        },
        force: {
          repulsion: 500,
          gravity: 0.1,
          edgeLength: 200,
          layoutAnimation: true
        },
        lineStyle: {
          color: '#909399',
          width: 2,
          type: 'solid',
          curveness: 0.1
        }
      }
    ]
  }

  // 设置图表配置项
  chartInstance.value.setOption(option)
}

// 处理图表数据，添加样式配置
const processChartData = (data) => {
  const processedData = JSON.parse(JSON.stringify(data))

  // 处理节点样式
  processedData.nodes.forEach(node => {
    // 设置图标
    node.symbol = getSymbolByType(node.type)

    // 设置节点大小
    node.symbolSize = getSymbolSizeByType(node.type)

    // 设置颜色
    node.itemStyle = {
      color: getColorByStatus(node.status)
    }

    // 设置标签样式
    node.label = {
      show: true,
      position: 'right'
    }
  })

  // 处理连线样式
  processedData.links.forEach(link => {
    // 设置连线颜色和样式
    link.lineStyle = {
      color: '#909399',
      width: 2,
      type: 'solid'
    }
  })

  return processedData
}

// 根据设备类型获取图标
const getSymbolByType = (type) => {
  const symbols = {
    substation: 'pin',
    transformer: 'rect',
    line: 'roundRect'
  }
  return symbols[type] || 'circle'
}

// 根据设备类型获取图标大小
const getSymbolSizeByType = (type) => {
  const sizes = {
    substation: 30,
    transformer: 25,
    line: 20
  }
  return sizes[type] || 25
}

// 根据设备状态获取颜色
const getColorByStatus = (status) => {
  const colors = {
    normal: '#67C23A',  // 绿色 - 正常
    heavyload: '#E6A23C',  // 黄色 - 重载
    overload: '#F56C6C'  // 红色 - 过载
  }
  return colors[status] || '#909399'  // 默认灰色
}

// 获取设备类型标签
const getTypeLabel = (type) => {
  const labels = {
    substation: '变电站',
    transformer: '变压器',
    line: '输电线路'
  }
  return labels[type] || type
}

// 获取设备状态标签
const getStatusLabel = (status) => {
  const labels = {
    normal: '正常',
    heavyload: '重载',
    overload: '过载'
  }
  return labels[status] || status
}

// 高亮节点及其关联线路
const highlightNode = (node) => {
  if (!chartInstance.value || !node) return

  const chartData = JSON.parse(JSON.stringify(originalData.value))

  // 处理节点样式
  chartData.nodes.forEach(n => {
    if (n.id === node.id) {
      // 高亮选中的节点
      n.itemStyle = {
        color: '#409EFF',  // 蓝色
        borderColor: '#fff',
        borderWidth: 3
      }
      n.symbolSize = getSymbolSizeByType(n.type) * 1.3
    } else {
      // 弱化其他节点
      n.itemStyle = {
        color: getColorByStatus(n.status),
        opacity: 0.3
      }
    }
  })

  // 处理连线样式
  chartData.links.forEach(link => {
    if (link.source === node.id || link.target === node.id) {
      // 高亮关联连线
      link.lineStyle = {
        color: '#409EFF',  // 蓝色
        width: 4,
        type: 'solid'
      }
    } else {
      // 弱化其他连线
      link.lineStyle = {
        color: '#909399',
        width: 1,
        type: 'dashed',
        opacity: 0.2
      }
    }
  })

  // 更新图表
  chartInstance.value.setOption({
    series: [
      {
        data: chartData.nodes,
        links: chartData.links
      }
    ]
  })

  // 3秒后恢复原始状态
  setTimeout(() => {
    renderChart()
  }, 3000)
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

// 暴露方法给父组件
defineExpose({
  highlightNode
})
</script>

<style lang="scss" scoped>
.topology-chart {
  width: 100%;
  height: 100%;
  min-height: 500px;
}

.chart-container {
  width: 100%;
  height: 100%;
}

// 响应式调整
@media (max-width: 768px) {
  .topology-chart {
    min-height: 400px;
  }
}

@media (max-width: 480px) {
  .topology-chart {
    min-height: 300px;
  }
}
</style>
