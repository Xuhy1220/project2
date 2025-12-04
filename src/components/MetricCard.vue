<template>
  <div class="metric-card" :style="{ background: linearGradient }">
    <div class="metric-content">
      <div class="metric-info">
        <div class="metric-title">{{ title }}</div>
        <div class="metric-value">
          {{ formatNumber(value) }}
          <span class="metric-unit" v-if="unit">{{ unit }}</span>
        </div>
        <div class="metric-growth" :class="{ positive: growth > 0, negative: growth < 0 }">
          <el-icon :color="growth > 0 ? '#10b981' : '#ef4444'">
            <ArrowUp v-if="growth > 0" />
            <ArrowDown v-else-if="growth < 0" />
            <Minus v-else />
          </el-icon>
          <span>{{ Math.abs(growth).toFixed(1) }}%</span>
        </div>
      </div>
      <div class="metric-icon">
        <component :is="iconComponent" :size="48" :color="iconColor" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, h } from 'vue'
import { ArrowUp, ArrowDown, Minus } from '@element-plus/icons-vue'
import { formatNumber } from '../utils'

// Props定义
const props = defineProps({
  title: {
    type: String,
    required: true,
    default: ''
  },
  value: {
    type: [Number, String],
    required: true,
    default: 0
  },
  unit: {
    type: String,
    required: false,
    default: ''
  },
  growth: {
    type: [Number, String],
    required: false,
    default: 0
  },
  icon: {
    type: String,
    required: true,
    default: 'Meter'
  },
  color: {
    type: String,
    required: false,
    default: '#667eea'
  }
})

// 计算属性
const iconComponent = computed(() => {
  // 动态导入Element Plus图标
  const icons = import.meta.globEager('@element-plus/icons-vue/*.vue')
  const iconName = props.icon
  const iconPath = `@element-plus/icons-vue/${iconName}.vue`

  if (icons[iconPath]) {
    return icons[iconPath].default
  }

  // 默认使用Meter图标
  return icons['@element-plus/icons-vue/Meter.vue']?.default || 'Meter'
})

const linearGradient = computed(() => {
  // 生成渐变背景
  const color = props.color
  const rgb = hexToRgb(color)
  return `linear-gradient(135deg, ${color}, ${color}80)`
})

const iconColor = computed(() => {
  // 生成图标颜色（背景色的浅色版本）
  const color = props.color
  const rgb = hexToRgb(color)
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`
})

// 辅助函数
const hexToRgb = (hex) => {
  // 移除#号
  hex = hex.replace(/^#/, '')

  // 解析RGB值
  const bigint = parseInt(hex, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255

  return { r, g, b }
}
</script>

<style lang="scss" scoped>
.metric-card {
  border-radius: 12px;
  padding: 24px;
  color: #ffffff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  // 添加装饰性渐变背景
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
    animation: pulse 8s ease-in-out infinite;
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  }

  .metric-content {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    position: relative;
    z-index: 1;
  }

  .metric-info {
    flex: 1;
  }

  .metric-title {
    font-size: 14px;
    font-weight: 500;
    opacity: 0.9;
    margin-bottom: 8px;
    letter-spacing: 0.5px;
  }

  .metric-value {
    font-size: 32px;
    font-weight: 700;
    line-height: 1;
    margin-bottom: 12px;
    letter-spacing: -1px;

    .metric-unit {
      font-size: 16px;
      font-weight: 400;
      opacity: 0.8;
      margin-left: 4px;
      vertical-align: super;
    }
  }

  .metric-growth {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 14px;
    font-weight: 500;
    padding: 4px 8px;
    border-radius: 6px;
    background-color: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(10px);

    &.positive {
      color: #d1fae5;
      background-color: rgba(16, 185, 129, 0.15);
    }

    &.negative {
      color: #fee2e2;
      background-color: rgba(239, 68, 68, 0.15);
    }
  }

  .metric-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    border-radius: 16px;
    background-color: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    transition: all 0.3s ease;

    .component {
      transition: transform 0.3s ease;
    }

    &:hover .component {
      transform: scale(1.1) rotate(5deg);
    }
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(0.8) rotate(0deg);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2) rotate(180deg);
    opacity: 0.8;
  }
}

// 响应式调整
@media (max-width: 768px) {
  .metric-card {
    padding: 16px;

    .metric-value {
      font-size: 24px;
    }

    .metric-growth {
      font-size: 12px;
    }

    .metric-icon {
      width: 60px;
      height: 60px;

      .component {
        font-size: 36px !important;
      }
    }
  }
}

@media (max-width: 480px) {
  .metric-card {
    padding: 12px;

    .metric-value {
      font-size: 20px;
    }

    .metric-growth {
      font-size: 11px;
      padding: 3px 6px;
    }

    .metric-icon {
      width: 50px;
      height: 50px;

      .component {
        font-size: 30px !important;
      }
    }
  }
}
</style>