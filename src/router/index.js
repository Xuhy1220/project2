import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: '数据看板', icon: 'Odometer' }
  },
  {
    path: '/analysis',
    name: 'analysis',
    component: () => import('../views/Analysis.vue'),
    meta: { title: '统计分析', icon: 'DataAnalysis' }
  },
  {
    path: '/alarm',
    name: 'alarm',
    component: () => import('../views/Alarm.vue'),
    meta: { title: '告警管理', icon: 'Warning' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 省级用电量管理系统` : '省级用电量管理系统'
  next()
})

export default router