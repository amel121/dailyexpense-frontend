import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/login', component: () => import('../views/Login.vue'), meta: { guest: true } },
  {
    path: '/',
    component: () => import('../components/Sidebar.vue'),
    meta: { auth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', component: () => import('../views/Dashboard.vue') },
      { path: 'transactions', component: () => import('../views/Transaction.vue') },
      { path: 'categories', component: () => import('../views/Category.vue') },
      { path: 'wallets', component: () => import('../views/Wallet.vue') },
      { path: 'budgets', component: () => import('../views/Budget.vue') },
      { path: 'reports', component: () => import('../views/Report.vue') },
      { path: 'charts', component: () => import('../views/Chart.vue') },
      { path: 'profile', component: () => import('../views/Profile.vue') },
      { path: 'settings', component: () => import('../views/Settings.vue') }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.auth && !token) return next('/login')
  if (to.meta.guest && token) return next('/dashboard')
  next()
})

export default router