<template>
  <div class="ranking-table">
    <el-table
      :data="data"
      :height="tableHeight"
      :stripe="stripe"
      :border="border"
      :size="size"
      :row-key="rowKey"
      v-loading="loading"
      element-loading-text="数据加载中..."
      element-loading-background="rgba(255, 255, 255, 0.9)"
      element-loading-spinner="el-icon-loading"
    >
      <!-- 排名列 -->
      <el-table-column
        type="index"
        :label="rankingLabel"
        width="70"
        align="center"
      >
        <template #default="{ $index }">
          <div class="ranking-number" :class="getRankingClass($index)">
            {{ $index + 1 }}
          </div>
        </template>
      </el-table-column>

      <!-- 名称列 -->
      <el-table-column
        :prop="nameField"
        :label="nameLabel"
        :width="nameWidth"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div class="name-cell">
            <span class="region-name">{{ row[nameField] }}</span>
          </div>
        </template>
      </el-table-column>

      <!-- 数值列 -->
      <el-table-column
        :prop="valueField"
        :label="valueLabel"
        :width="valueWidth"
        align="right"
      >
        <template #default="{ row }">
          <div class="value-cell">
            <span class="value-text">{{ formatNumber(row[valueField]) }}</span>
            <span class="value-unit" v-if="valueUnit">{{ valueUnit }}</span>
          </div>
        </template>
      </el-table-column>

      <!-- 增长率列 -->
      <el-table-column
        :prop="growthField"
        :label="growthLabel"
        :width="growthWidth"
        align="right"
        v-if="showGrowth"
      >
        <template #default="{ row }">
          <div class="growth-cell" :class="{ positive: row[growthField] > 0, negative: row[growthField] < 0 }">
            <el-icon :color="row[growthField] > 0 ? '#10b981' : '#ef4444'">
              <ArrowUp v-if="row[growthField] > 0" />
              <ArrowDown v-else-if="row[growthField] < 0" />
              <Minus v-else />
            </el-icon>
            <span>{{ Math.abs(row[growthField]).toFixed(1) }}%</span>
          </div>
        </template>
      </el-table-column>

      <!-- 自定义列 -->
      <template v-if="customColumns && customColumns.length > 0">
        <el-table-column
          v-for="column in customColumns"
          :key="column.prop"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :align="column.align || 'left'"
          :show-overflow-tooltip="column.showOverflowTooltip || false"
        >
          <template #default="{ row }">
            <slot :name="column.prop" :row="row"></slot>
          </template>
        </el-table-column>
      </template>
    </el-table>

    <!-- 空状态 -->
    <div v-if="!loading && (!data || data.length === 0)" class="empty-state">
      <el-icon size="48" color="#94a3b8">
        <DocumentRemove />
      </el-icon>
      <div class="empty-text">暂无数据</div>
      <div class="empty-subtext">当前没有可显示的排名数据</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { ArrowUp, ArrowDown, Minus, DocumentRemove } from '@element-plus/icons-vue'
import { formatNumber } from '../utils'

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
  growthField: {
    type: String,
    required: false,
    default: 'growth'
  },
  nameLabel: {
    type: String,
    required: false,
    default: '名称'
  },
  valueLabel: {
    type: String,
    required: false,
    default: '数值'
  },
  growthLabel: {
    type: String,
    required: false,
    default: '增长率'
  },
  rankingLabel: {
    type: String,
    required: false,
    default: '排名'
  },
  valueUnit: {
    type: String,
    required: false,
    default: ''
  },
  showGrowth: {
    type: Boolean,
    required: false,
    default: true
  },
  nameWidth: {
    type: [Number, String],
    required: false,
    default: 150
  },
  valueWidth: {
    type: [Number, String],
    required: false,
    default: 120
  },
  growthWidth: {
    type: [Number, String],
    required: false,
    default: 120
  },
  stripe: {
    type: Boolean,
    required: false,
    default: true
  },
  border: {
    type: Boolean,
    required: false,
    default: false
  },
  size: {
    type: String,
    required: false,
    default: 'small',
    validator: (value) => {
      return ['large', 'default', 'small'].includes(value)
    }
  },
  rowKey: {
    type: [String, Function],
    required: false,
    default: 'id'
  },
  loading: {
    type: Boolean,
    required: false,
    default: false
  },
  customColumns: {
    type: Array,
    required: false,
    default: () => []
  }
})

// 响应式引用
const tableHeight = ref(400)

// 计算表格高度（响应式）
const calculateTableHeight = () => {
  const containerHeight = window.innerHeight
  // 根据容器高度动态计算表格高度
  tableHeight.value = Math.min(containerHeight * 0.4, 500)
}

// 获取排名样式类
const getRankingClass = (index) => {
  if (index === 0) return 'gold'
  if (index === 1) return 'silver'
  if (index === 2) return 'bronze'
  return ''
}

// 监听窗口大小变化，重新计算表格高度
watch(
  () => window.innerHeight,
  () => {
    calculateTableHeight()
  }
)

// 组件挂载时计算表格高度
onMounted(() => {
  calculateTableHeight()
  // 监听窗口大小变化
  window.addEventListener('resize', calculateTableHeight)
})

// 组件卸载时清除事件监听
onUnmounted(() => {
  window.removeEventListener('resize', calculateTableHeight)
})
</script>

<style lang="scss" scoped>
.ranking-table {
  width: 100%;
  overflow: hidden;

  .el-table {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

    &::before {
      height: 0;
    }

    &::after {
      width: 0;
    }

    .el-table__header-wrapper {
      background-color: #f8fafc;

      th {
        background-color: #f8fafc;
        color: #475569;
        font-weight: 600;
        font-size: 13px;
        border-bottom: 2px solid #e2e8f0;
        padding: 12px 0;
      }
    }

    .el-table__body-wrapper {
      tr {
        transition: background-color 0.2s ease;

        &:hover > td {
          background-color: #f8fafc;
        }
      }

      td {
        padding: 12px 0;
        border-bottom: 1px solid #f1f5f9;
        font-size: 13px;
      }
    }

    .el-table__row--striped {
      background-color: #fafafa;
    }
  }

  .ranking-number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-weight: 600;
    font-size: 14px;
    background-color: #f1f5f9;
    color: #475569;

    &.gold {
      background: linear-gradient(135deg, #ffd700, #ffed4e);
      color: #744210;
      box-shadow: 0 2px 8px rgba(255, 215, 0, 0.3);
    }

    &.silver {
      background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
      color: #4a5568;
      box-shadow: 0 2px 8px rgba(192, 192, 192, 0.3);
    }

    &.bronze {
      background: linear-gradient(135deg, #cd7f32, #e9b872);
      color: #4a2c1a;
      box-shadow: 0 2px 8px rgba(205, 127, 50, 0.3);
    }
  }

  .name-cell {
    .region-name {
      font-weight: 500;
      color: #334155;
    }
  }

  .value-cell {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;

    .value-text {
      font-weight: 600;
      color: #1e293b;
    }

    .value-unit {
      font-size: 12px;
      color: #64748b;
    }
  }

  .growth-cell {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;

    &.positive {
      background-color: #d1fae5;
      color: #065f46;
    }

    &.negative {
      background-color: #fee2e2;
      color: #991b1b;
    }
  }

  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #64748b;

    .empty-icon {
      font-size: 48px;
      color: #94a3b8;
      margin-bottom: 16px;
    }

    .empty-text {
      font-size: 14px;
      margin-bottom: 8px;
    }

    .empty-subtext {
      font-size: 12px;
      color: #94a3b8;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .ranking-table {
    .el-table {
      font-size: 12px;

      .el-table__header-wrapper th {
        padding: 10px 0;
        font-size: 12px;
      }

      .el-table__body-wrapper td {
        padding: 10px 0;
        font-size: 12px;
      }
    }

    .ranking-number {
      width: 28px;
      height: 28px;
      font-size: 13px;
    }
  }
}

@media (max-width: 480px) {
  .ranking-table {
    .el-table {
      .el-table__header-wrapper th {
        padding: 8px 0;
        font-size: 11px;
      }

      .el-table__body-wrapper td {
        padding: 8px 0;
        font-size: 11px;
      }
    }

    .ranking-number {
      width: 24px;
      height: 24px;
      font-size: 12px;
    }

    .value-cell {
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;

      .value-text {
        font-size: 12px;
      }

      .value-unit {
        font-size: 11px;
      }
    }

    .growth-cell {
      font-size: 11px;
      padding: 2px 6px;
    }
  }
}
</style>