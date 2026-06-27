<template>
  <div class="p-4">
    <h4 class="fw-bold mb-4">Dashboard</h4>

    <!-- Stat Cards -->
    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-primary text-white">
          <div class="card-body">
            <div class="small">Total Saldo</div>
            <div class="fs-4 fw-bold">{{ formatRp(stats.saldo) }}</div>
            <i class="bi bi-wallet2 fs-1 opacity-25 float-end mt-n4"></i>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-success text-white">
          <div class="card-body">
            <div class="small">Pemasukan</div>
            <div class="fs-4 fw-bold">{{ formatRp(stats.pemasukan) }}</div>
            <i class="bi bi-arrow-down-circle fs-1 opacity-25 float-end mt-n4"></i>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-danger text-white">
          <div class="card-body">
            <div class="small">Pengeluaran</div>
            <div class="fs-4 fw-bold">{{ formatRp(stats.pengeluaran) }}</div>
            <i class="bi bi-arrow-up-circle fs-1 opacity-25 float-end mt-n4"></i>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-info text-white">
          <div class="card-body">
            <div class="small">Total Transaksi</div>
            <div class="fs-4 fw-bold">{{ stats.total }}</div>
            <i class="bi bi-receipt fs-1 opacity-25 float-end mt-n4"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Chart + Recent -->
    <div class="row g-3">
      <div class="col-md-7">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-bold">Pemasukan vs Pengeluaran</div>
          <div class="card-body">
            <Bar v-if="chartData" :data="chartData" :options="chartOptions" />
          </div>
        </div>
      </div>
      <div class="col-md-5">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-bold">Transaksi Terbaru</div>
          <div class="list-group list-group-flush">
            <div v-for="t in recent" :key="t.id_transaksi"
              class="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <div class="fw-semibold">{{ t.categories?.nama_kategori || '-' }}</div>
                <small class="text-muted">{{ t.tanggal }}</small>
              </div>
              <span :class="t.jenis === 'pemasukan' ? 'text-success' : 'text-danger'" class="fw-bold">
                {{ t.jenis === 'pemasukan' ? '+' : '-' }}{{ formatRp(t.nominal) }}
              </span>
            </div>
            <div v-if="!recent.length" class="list-group-item text-muted text-center">Belum ada transaksi</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import api from '../services/api'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const stats = ref({ saldo: 0, pemasukan: 0, pengeluaran: 0, total: 0 })
const recent = ref([])
const chartData = ref(null)
const chartOptions = { responsive: true, plugins: { legend: { position: 'top' } } }

const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)

onMounted(async () => {
  const res = await api.get('/transactions')
  const data = res.data.data
  recent.value = data.slice(0, 5)

  const pemasukan = data.filter(t => t.jenis === 'pemasukan').reduce((s, t) => s + Number(t.nominal), 0)
  const pengeluaran = data.filter(t => t.jenis === 'pengeluaran').reduce((s, t) => s + Number(t.nominal), 0)
  stats.value = { pemasukan, pengeluaran, saldo: pemasukan - pengeluaran, total: data.length }

  // Monthly chart
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
  const income = Array(12).fill(0)
  const expense = Array(12).fill(0)
  data.forEach(t => {
    const m = new Date(t.tanggal).getMonth()
    if (t.jenis === 'pemasukan') income[m] += Number(t.nominal)
    else expense[m] += Number(t.nominal)
  })

  chartData.value = {
    labels: months,
    datasets: [
      { label: 'Pemasukan', data: income, backgroundColor: '#198754' },
      { label: 'Pengeluaran', data: expense, backgroundColor: '#dc3545' }
    ]
  }
})
</script>