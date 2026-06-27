<template>
  <div class="p-4">
    <div class="d-flex justify-content-between mb-3">
      <h4 class="fw-bold mb-0">Budget</h4>
      <button class="btn btn-primary" @click="openAdd">+ Tambah</button>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-auto">
        <select v-model="filterBulan" class="form-select" @change="load">
          <option v-for="(m,i) in bulanList" :key="i" :value="i+1">{{ m }}</option>
        </select>
      </div>
      <div class="col-auto">
        <select v-model="filterTahun" class="form-select" @change="load">
          <option v-for="y in tahunList" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>
    <div class="row g-3">
      <div class="col-md-4" v-for="b in budgets" :key="b.id_budget">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h6 class="fw-bold">{{ b.categories?.nama_kategori }}</h6>
                <div class="text-muted small">{{ bulanList[b.bulan-1] }} {{ b.tahun }}</div>
                <div class="fs-5 fw-bold text-warning">{{ formatRp(b.nominal_budget) }}</div>
              </div>
              <i class="bi bi-piggy-bank fs-1 text-warning opacity-50"></i>
            </div>
            <div class="mt-2">
              <button class="btn btn-sm btn-outline-warning me-1" @click="openEdit(b)"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" @click="hapus(b.id_budget)"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        </div>
      </div>
      <div v-if="!budgets.length" class="col-12 text-center text-muted py-5">Belum ada budget</div>
    </div>

    <div class="modal fade" id="modalBudget" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editId ? 'Edit' : 'Tambah' }} Budget</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label">Kategori (Pengeluaran)</label>
              <select v-model="form.id_kategori" class="form-select">
                <option v-for="c in categories" :key="c.id_kategori" :value="c.id_kategori">{{ c.nama_kategori }}</option>
              </select>
            </div>
            <div class="mb-2">
              <label class="form-label">Nominal Budget</label>
              <input v-model="form.nominal_budget" type="number" class="form-control" />
            </div>
            <div class="row">
              <div class="col mb-2">
                <label class="form-label">Bulan</label>
                <select v-model="form.bulan" class="form-select">
                  <option v-for="(m,i) in bulanList" :key="i" :value="i+1">{{ m }}</option>
                </select>
              </div>
              <div class="col mb-2">
                <label class="form-label">Tahun</label>
                <select v-model="form.tahun" class="form-select">
                  <option v-for="y in tahunList" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
            <button class="btn btn-primary" @click="save">Simpan</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import api from '../services/api'
import Swal from 'sweetalert2'

const budgets = ref([])
const categories = ref([])
const editId = ref(null)
const now = new Date()
const filterBulan = ref(now.getMonth() + 1)
const filterTahun = ref(now.getFullYear())
const bulanList = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const tahunList = [2023, 2024, 2025, 2026]
const form = ref({ id_kategori: '', nominal_budget: 0, bulan: now.getMonth() + 1, tahun: now.getFullYear() })
const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)

const load = async () => {
  const res = await api.get('/budgets', { params: { bulan: filterBulan.value, tahun: filterTahun.value } })
  budgets.value = res.data.data
}
onMounted(async () => {
  await load()
  const res = await api.get('/categories')
  categories.value = res.data.data.filter(c => c.jenis === 'pengeluaran')
})

const openAdd = () => { editId.value = null; form.value = { id_kategori: '', nominal_budget: 0, bulan: filterBulan.value, tahun: filterTahun.value }; new Modal(document.getElementById('modalBudget')).show() }
const openEdit = (b) => { editId.value = b.id_budget; form.value = { id_kategori: b.id_kategori, nominal_budget: b.nominal_budget, bulan: b.bulan, tahun: b.tahun }; new Modal(document.getElementById('modalBudget')).show() }
const save = async () => {
  if (editId.value) await api.put(`/budgets/${editId.value}`, form.value)
  else await api.post('/budgets', form.value)
  Modal.getInstance(document.getElementById('modalBudget')).hide()
  await load(); Swal.fire('Berhasil', '', 'success')
}
const hapus = async (id) => {
  const c = await Swal.fire({ title: 'Hapus?', icon: 'warning', showCancelButton: true })
  if (c.isConfirmed) { await api.delete(`/budgets/${id}`); await load() }
}
</script>