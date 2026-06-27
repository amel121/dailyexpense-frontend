<template>
  <div :data-bs-theme="appStore.theme" style="min-height:100vh">
    <nav class="navbar navbar-expand-lg bg-primary px-3 d-lg-none">
      <span class="navbar-brand text-white fw-bold">💰 DailyExpense</span>
      <button class="navbar-toggler" type="button" @click="sidebarOpen = !sidebarOpen">
        <span class="navbar-toggler-icon"></span>
      </button>
    </nav>

    <div class="d-flex">
      <!-- Sidebar -->
      <div :class="['sidebar bg-primary text-white d-flex flex-column', sidebarOpen ? 'show' : '']"
        style="width:240px; min-height:100vh; position:fixed; z-index:100; transition:.3s">
        <div class="p-3 border-bottom border-light">
          <h5 class="fw-bold mb-0">💰 DailyExpense</h5>
          <small>{{ authStore.user?.nama }}</small>
        </div>
        <nav class="flex-grow-1 p-2">
          <router-link v-for="item in menu" :key="item.path"
            :to="item.path" class="nav-link text-white py-2 px-3 rounded mb-1 d-flex align-items-center gap-2"
            active-class="bg-white text-primary fw-bold" @click="sidebarOpen = false">
            <i :class="item.icon"></i> {{ item.label }}
          </router-link>
        </nav>
        <div class="p-3 border-top border-light">
          <button class="btn btn-outline-light btn-sm w-100" @click="logout">
            <i class="bi bi-box-arrow-right"></i> Logout
          </button>
        </div>
      </div>

      <!-- Main Content -->
      <div class="flex-grow-1" style="margin-left:240px">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useAppStore } from '../stores/app'

const authStore = useAuthStore()
const appStore = useAppStore()
const router = useRouter()
const sidebarOpen = ref(false)

const menu = [
  { path: '/dashboard', icon: 'bi bi-speedometer2', label: 'Dashboard' },
  { path: '/transactions', icon: 'bi bi-arrow-left-right', label: 'Transaksi' },
  { path: '/categories', icon: 'bi bi-tag', label: 'Kategori' },
  { path: '/wallets', icon: 'bi bi-wallet2', label: 'Wallet' },
  { path: '/budgets', icon: 'bi bi-piggy-bank', label: 'Budget' },
  { path: '/reports', icon: 'bi bi-file-earmark-bar-graph', label: 'Laporan' },
  { path: '/charts', icon: 'bi bi-bar-chart-line', label: 'Grafik' },
  { path: '/profile', icon: 'bi bi-person-circle', label: 'Profil' },
  { path: '/settings', icon: 'bi bi-gear', label: 'Pengaturan' }
]

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar.show { transform: translateX(0); }
  .flex-grow-1[style] { margin-left: 0 !important; }
}
</style>