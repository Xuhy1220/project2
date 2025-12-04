<template>
  <div class="header-wrapper">
    <div class="header-left">
      <el-icon size="24" color="#4F46E5">
        <Thunderbolt />
      </el-icon>
      <h1 class="system-title">省级用电量管理系统</h1>
    </div>
    <div class="header-right">
      <el-dropdown @command="handleDropdownCommand">
        <span class="user-info">
          <el-avatar :size="32" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e5588d Cube SVG.svg" />
          <span class="user-name">{{ userName }}</span>
          <el-icon class="arrow-icon">
            <ArrowDown />
          </el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon>
              系统设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><ArrowRight /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Thunderbolt, User, Setting, ArrowRight, ArrowDown } from '@element-plus/icons-vue'

const userName = ref('管理员')

const handleDropdownCommand = (command) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人中心功能开发中...')
      break
    case 'settings':
      ElMessage.info('系统设置功能开发中...')
      break
    case 'logout':
      ElMessage.success('退出登录成功')
      break
    default:
      break
  }
}
</script>

<style lang="scss" scoped>
.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 32px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-title {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    background-color: #f1f5f9;
  }
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.arrow-icon {
  font-size: 12px;
  color: #64748b;
  transition: transform 0.3s ease;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>