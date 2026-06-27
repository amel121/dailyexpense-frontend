<template>
  <div class="p-4">
    <h4 class="fw-bold mb-3">Laporan</h4>
    <div class="card border-0 shadow-sm p-3 mb-3">
      <div class="row g-2 align-items-end">
        <div class="col-md-2">
          <label class="form-label">Periode</label>
          <select v-model="params.periode" class="form-select">
            <option value="harian">Harian</option>
            <option value="bulanan">Bulanan</option>
            <option value="tahunan">Tahunan</option>
          </select>
        </div>
        <div class="col-md-2" v-if="params.periode === 'harian'">
          <label class="form-label">Tanggal</label>
          <input v-model="params.tanggal" type="date" class="form-control" />
        </div>
        <div class="col-md-2" v-if="params.periode === 'bulanan'">
          <label class="form-label">Bulan</label>
          <select v-model="params.bulan" class="form-select">
            <option v-for="(m,i) in bulanList" :key="i" :value="i+1">{{ m }}</option>
          </select>
        </div>
        <div class="col-md-2" v-if="params.periode !== 'harian'">
          <label class="form-label">Tahun</label>
          <select v-model="params.tahun" class="form-select">
            <option v-for="y in [2023,2024,2025,2026]" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
        <div class="col-md-2">
          <button class="btn btn-primary w-100" @click="load">Tampilkan</button>
        </div>
        <div class="col-md-2">
          <button class="btn btn-success w-100" @click="exportExcel">Export Excel</button>
        </div>
        <div class="col-md-2">
          <button class="btn btn-danger w-100" @click="exportPDF">Export PDF</button>
        </div>
      </div>
    </div>

    <div class="row g-3 mb-3" v-if="report">
      <div class="col-md-4"><div class="card border-0 shadow-sm bg-success text-white p-3"><div class="small">Pemasukan</div><div class="fs-5 fw-bold">{{ formatRp(report.ringkasan.pemasukan) }}</div></div></div>
      <div class="col-md-4"><div class="card border-0 shadow-sm bg-danger text-white p-3"><div class="small">Pengeluaran</div><div class="fs-5 fw-bold">{{ formatRp(report.ringkasan.pengeluaran) }}</div></div></div>
      <div class="col-md-4"><div class="card border-0 shadow-sm bg-primary text-white p-3"><div class="small">Saldo</div><div class="fs-5 fw-bold">{{ formatRp(report.ringkasan.saldo) }}</div></div></div>
    </div>

    <div class="card border-0 shadow-sm" v-if="report">
      <div class="table-responsive">
        <table class="table table-hover mb-0" id="reportTable">
          <thead class="table-light">
            <tr><th>Tanggal</th><th>Kategori</th><th>Wallet</th><th>Deskripsi</th><th>Jenis</th><th>Nominal</th></tr>
          </thead>
          <tbody>
            <tr v-for="t in report.transaksi" :key="t.id_transaksi">
              <td>{{ t.tanggal }}</td>
              <td>{{ t.categories?.nama_kategori || '-' }}</td>
              <td>{{ t.wallets?.nama_wallet || '-' }}</td>
              <td>{{ t.deskripsi || '-' }}</td>
              <td><span :class="t.jenis === 'pemasukan' ? 'badge bg-success' : 'badge bg-danger'">{{ t.jenis }}</span></td>
              <td>{{ formatRp(t.nominal) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '../services/api'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

const report = ref(null)
const bulanList = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const now = new Date()
const params = ref({ periode: 'bulanan', bulan: now.getMonth() + 1, tahun: now.getFullYear(), tanggal: now.toISOString().split('T')[0] })
const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)

const load = async () => {
  const res = await api.get('/reports', { params: params.value })
  report.value = res.data.data
}

const exportExcel = () => {
  if (!report.value) return
  const rows = report.value.transaksi.map(t => ({
    Tanggal: t.tanggal, Kategori: t.categories?.nama_kategori, Wallet: t.wallets?.nama_wallet,
    Deskripsi: t.deskripsi, Jenis: t.jenis, Nominal: t.nominal
  }))
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan')
  XLSX.writeFile(wb, `laporan-${params.value.periode}.xlsx`)
}

const exportPDF = () => {
  if (!report.value) return
  const doc = new jsPDF()
  doc.text('Laporan DailyExpense', 14, 15)
  const rows = report.value.transaksi.map(t => [t.tanggal, t.categories?.nama_kategori, t.wallets?.nama_wallet, t.jenis, formatRp(t.nominal)])
  doc.autoTable({ head: [['Tanggal','Kategori','Wallet','Jenis','Nominal']], body: rows, startY: 25 })
  doc.save(`laporan-${params.value.periode}.pdf`)
}
</script>