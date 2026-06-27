<template>
  <div class="p-4">
    <h4 class="fw-bold mb-4">Pengaturan</h4>
    <div class="card border-0 shadow-sm p-4" style="max-width:400px">
      <div class="mb-3">
        <label class="form-label fw-semibold">Tema</label>
        <div class="d-flex gap-2">
          <button :class="['btn', appStore.theme === 'light' ? 'btn-primary' : 'btn-outline-secondary']" @click="appStore.toggleTheme">
            ☀️ Terang
          </button>
          <button :class="['btn', appStore.theme === 'dark' ? 'btn-primary' : 'btn-outline-secondary']" @click="appStore.toggleTheme">
            🌙 Gelap
          </button>
        </div>
      </div>
      <div class="mb-3">
        <label class="form-label fw-semibold">Mata Uang</label>
        <select v-model="currency" class="form-select" @change="appStore.setCurrency(currency)">
          <option value="IDR">IDR - Rupiah</option>
          <option value="USD">USD - Dollar</option>
          <option value="EUR">EUR - Euro</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAppStore } from '../stores/app'

const appStore = useAppStore()
const currency = ref(appStore.currency)
</script>