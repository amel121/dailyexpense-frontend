import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    theme: localStorage.getItem('theme') || 'light',
    currency: localStorage.getItem('currency') || 'IDR'
  }),
  actions: {
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      localStorage.setItem('theme', this.theme)
      document.body.setAttribute('data-bs-theme', this.theme)
    },
    setCurrency(val) {
      this.currency = val
      localStorage.setItem('currency', val)
    }
  }
})