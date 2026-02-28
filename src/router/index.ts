import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { auth } from '@/config/firebase'
import { onAuthStateChanged } from 'firebase/auth'

function getCurrentUser(): Promise<import('firebase/auth').User | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe()
      resolve(user)
    })
  })
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { requiresAuth: false, title: 'Login' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/pages/RegisterPage.vue'),
    meta: { requiresAuth: false, title: 'Daftar' },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/pages/DashboardPage.vue'),
    meta: { requiresAuth: true, title: 'Dashboard' },
  },
  {
    path: '/projects',
    name: 'Projects',
    component: () => import('@/pages/ProjectPage.vue'),
    meta: { requiresAuth: true, title: 'Master Project' },
  },
  {
    path: '/pengguna',
    name: 'Pengguna',
    component: () => import('@/pages/PenggunaPage.vue'),
    meta: { requiresAuth: true, title: 'Pengguna FCM' },
  },
  {
    path: '/transaksi',
    name: 'Transaksi',
    component: () => import('@/pages/TransaksiPage.vue'),
    meta: { requiresAuth: true, title: 'Transaksi FCM' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const currentUser = await getCurrentUser()

  document.title = `${to.meta.title || 'FCM Web App'} — FCM Web App`

  if (to.meta.requiresAuth && !currentUser) {
    return { name: 'Login' }
  }

  if (
    currentUser &&
    (to.name === 'Login' || to.name === 'Register')
  ) {
    return { name: 'Dashboard' }
  }
})

export default router
