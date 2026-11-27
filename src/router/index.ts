import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/servicos',
      name: 'services',
      component: () => import('@/views/public/ServicesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/profissionais',
      name: 'professionals-public',
      component: () => import('@/views/public/ProfessionalsView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/agendar',
      name: 'booking',
      component: () => import('@/views/public/BookingView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/agenda',
      name: 'agenda',
      component: () => import('@/views/app/AgendaView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/comandas',
      name: 'commands',
      component: () => import('@/views/app/CommandsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/servicos',
      name: 'services-admin',
      component: () => import('@/views/app/ServicesAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/profissionais',
      name: 'professionals-admin',
      component: () => import('@/views/app/ProfessionalsAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/clientes',
      name: 'clients',
      component: () => import('@/views/app/ClientsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (blank layout)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
