<template>
  <div class="card-with-header card">
    <div class="card-header">
      <div class="card-title">{{ title }}</div>
      <div class="card-actions">
        <slot name="actions"></slot>
      </div>
    </div>
    <div class="card-body">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// Props定义
const props = defineProps({
  title: {
    type: String,
    required: true,
    default: ''
  },
  subtitle: {
    type: String,
    required: false,
    default: ''
  },
  bordered: {
    type: Boolean,
    required: false,
    default: true
  },
  shadow: {
    type: [Boolean, String],
    required: false,
    default: true
  }
})

// 计算属性
const shadowClass = computed(() => {
  if (typeof props.shadow === 'string') {
    return props.shadow
  }
  return props.shadow ? 'shadow-md' : ''
})
</script>

<style lang="scss" scoped>
.card-with-header {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  // 添加装饰性顶部边框
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #667eea, #764ba2, #f093fb);
    border-radius: 8px 8px 0 0;
  }

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    position: relative;

    .card-title {
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 8px;

      &::before {
        content: '';
        width: 4px;
        height: 16px;
        background: #667eea;
        border-radius: 2px;
      }
    }

    .card-subtitle {
      font-size: 12px;
      color: #64748b;
      margin-left: 12px;
    }

    .card-actions {
      display: flex;
      gap: 8px;

      .el-button {
        padding: 4px 12px;
        font-size: 12px;
        height: auto;
      }

      .el-icon {
        font-size: 14px;
        color: #64748b;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          color: #667eea;
          transform: scale(1.1);
        }
      }
    }
  }

  .card-body {
    padding: 20px;
  }
}

// 响应式调整
@media (max-width: 768px) {
  .card-with-header {
    .card-header {
      padding: 12px 16px;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;

      .card-title {
        font-size: 14px;
      }

      .card-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }

    .card-body {
      padding: 16px;
    }
  }
}

@media (max-width: 480px) {
  .card-with-header {
    .card-header {
      padding: 10px 12px;

      .card-title {
        font-size: 13px;
      }

      .card-actions {
        gap: 6px;

        .el-button {
          padding: 3px 8px;
          font-size: 11px;
        }
      }
    }

    .card-body {
      padding: 12px;
    }
  }
}
</style>