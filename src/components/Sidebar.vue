<template>
  <div class="sidebar-wrapper">
    <el-menu
      :default-active="$route.path"
      class="sidebar-menu"
      mode="vertical"
      background-color="#0f172a"
      text-color="#94a3b8"
      active-text-color="#60a5fa"
      @select="handleMenuSelect"
      :collapse-transition="false"
    >
      <el-menu-item
        v-for="item in menuItems"
        :key="item.path"
        :index="item.path"
      >
        <component :is="item.icon" class="menu-icon" />
        <template #title>{{ item.title }}</template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Odometer, DataAnalysis, Warning, Connection, List } from '@element-plus/icons-vue'

const router = useRouter()

const menuItems = ref([
  {
    path: '/',
    title: '数据看板',
    icon: Odometer
  },
  {
    path: '/analysis',
    title: '统计分析',
    icon: DataAnalysis
  },
  {
    path: '/alarm',
    title: '告警管理',
    icon: Warning
  },
  {
    path: '/topology',
    title: '设备拓扑',
    icon: Connection
  },
  {
    path: '/inspection',
    title: '巡检管理',
    icon: List
  }
])

const handleMenuSelect = (index) => {
  router.push(index)
}
</script>

<style lang="scss" scoped>
.sidebar-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.sidebar-menu {
  border: none;
  height: 100%;
  padding: 20px 0;

  :deep(.el-menu-item) {
    height: 48px;
    line-height: 48px;
    margin: 4px 12px;
    border-radius: 8px;
    background-color: transparent;
    transition: all 0.3s ease;

    &:hover {
      background-color: #1e293b;
      color: #60a5fa;
    }

    &.is-active {
      background-color: #1e293b;
      color: #60a5fa;
    }
  }

  :deep(.el-menu-item__icon) {
    margin-right: 12px;
    font-size: 18px;
  }

  :deep(.el-menu-item__content) {
    font-size: 14px;
    font-weight: 500;
  }
}
</style>
