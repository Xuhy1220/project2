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
  },
  {
    path: '/topology',
    name: 'topology',
    component: () => import('../views/Topology.vue'),
    meta: { title: '设备拓扑', icon: 'Connection' }
  },
  {
    path: '/inspection',
    name: 'inspection',
    component: () => import('../views/Inspection.vue'),
    meta: { title: '巡检管理', icon: 'List' }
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