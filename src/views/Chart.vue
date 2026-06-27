<template>
  <div class="p-4">
    <h4 class="fw-bold mb-4">Grafik</h4>
    <div class="row g-3">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-bold">Pie Chart Pengeluaran per Kategori</div>
          <div class="card-body"><Pie v-if="pieData" :data="pieData" /></div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-bold">Bar Chart Pemasukan Bulanan</div>
          <div class="card-body"><Bar v-if="barData" :data="barData" /></div>
        </div>
      </div>
      <div class="col-md-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-bold">Line Chart Perubahan Saldo</div>
          <div class="card-body"><Line v-if="lineData" :data="lineData" /></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Pie, Bar, Line } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import api from '../services/api'

ChartJS.register(ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend)

const pieData = ref(null)
const barData = ref(null)
const lineData = ref(null)

onMounted(async () => {
  const res = await api.get('/transactions')
  const data = res.data.data

  // Pie - pengeluaran per kategori
  const expenseByCategory = {}
  data.filter(t => t.jenis === 'pengeluaran').forEach(t => {
    const name = t.categories?.nama_kategori || 'Lainnya'
    expenseByCategory[name] = (expenseByCategory[name] || 0) + Number(t.nominal)
  })
  pieData.value = {
    labels: Object.keys(expenseByCategory),
    datasets: [{ data: Object.values(expenseByCategory), backgroundColor: ['#FF6384','#36A2EB','#FFCE56','#4BC0C0','#9966FF','#FF9F40','#FF6384','#C9CBCF'] }]
  }

  // Bar - pemasukan bulanan
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
  const income = Array(12).fill(0)
  data.filter(t => t.jenis === 'pemasukan').forEach(t => { income[new Date(t.tanggal).getMonth()] += Number(t.nominal) })
  barData.value = { labels: months, datasets: [{ label: 'Pemasukan', data: income, backgroundColor: '#198754' }] }

  // Line - saldo harian
  const sorted = [...data].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))
  let saldo = 0
  const lineLabels = [], lineSaldo = []
  sorted.forEach(t => {
    saldo += t.jenis === 'pemasukan' ? Number(t.nominal) : -Number(t.nominal)
    lineLabels.push(t.tanggal)
    lineSaldo.push(saldo)
  })
  lineData.value = { labels: lineLabels, datasets: [{ label: 'Saldo', data: lineSaldo, borderColor: '#0d6efd', tension: 0.3, fill: false }] }
})
</script>