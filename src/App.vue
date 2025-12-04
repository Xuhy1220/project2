<template>
  <div class="app-container">
    <el-container>
      <el-aside width="200px" class="aside-container">
        <Sidebar />
      </el-aside>
      <el-container>
        <el-header class="header-container">
          <Header />
        </el-header>
        <el-main class="main-container">
          <router-view v-slot="{ Component }">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
</script>

<style lang="scss">
.app-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.aside-container {
  background-color: #0f172a;
  overflow-y: auto;
}

.header-container {
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.main-container {
  background-color: #f7f9fc;
  padding: 20px;
  overflow-y: auto;
}
</style>