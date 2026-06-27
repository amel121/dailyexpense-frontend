<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
    <div class="card shadow p-4" style="width:380px">
      <div class="text-center mb-4">
        <h3 class="fw-bold text-primary">💰 DailyExpense</h3>
        <p class="text-muted">Sistem Keuangan Harian</p>
      </div>

      <div v-if="!isRegister">
        <div class="mb-3">
          <label class="form-label">Username</label>
          <input v-model="form.username" type="text" class="form-control" placeholder="Masukkan username" />
        </div>
        <div class="mb-3">
          <label class="form-label">Password</label>
          <input v-model="form.password" type="password" class="form-control" placeholder="Masukkan password" />
        </div>
        <button class="btn btn-primary w-100" @click="login" :disabled="loading">
          {{ loading ? 'Loading...' : 'Login' }}
        </button>
        <p class="text-center mt-3 mb-0">
          Belum punya akun? <a href="#" @click.prevent="isRegister=true">Daftar</a>
        </p>
      </div>

      <div v-else>
        <div class="mb-3">
          <label class="form-label">Nama</label>
          <input v-model="regForm.nama" type="text" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input v-model="regForm.email" type="email" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Username</label>
          <input v-model="regForm.username" type="text" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Password</label>
          <input v-model="regForm.password" type="password" class="form-control" />
        </div>
        <button class="btn btn-success w-100" @click="register" :disabled="loading">
          {{ loading ? 'Loading...' : 'Daftar' }}
        </button>
        <p class="text-center mt-3 mb-0">
          Sudah punya akun? <a href="#" @click.prevent="isRegister=false">Login</a>
        </p>
      </div>

      <div v-if="error" class="alert alert-danger mt-3 mb-0">{{ error }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const loading = ref(false)
const error = ref('')
const isRegister = ref(false)

const form = ref({ username: '', password: '' })
const regForm = ref({ nama: '', email: '', username: '', password: '' })

const login = async () => {
  loading.value = true; error.value = ''
  try {
    await authStore.login(form.value)
    router.push('/dashboard')
  } catch (e) {
    error.value = e.response?.data?.message || 'Login gagal'
  } finally { loading.value = false }
}

const register = async () => {
  loading.value = true; error.value = ''
  try {
    await authStore.register(regForm.value)
    router.push('/dashboard')
  } catch (e) {
    error.value = e.response?.data?.message || 'Registrasi gagal'
  } finally { loading.value = false }
}
</script>