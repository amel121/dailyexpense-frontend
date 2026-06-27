<template>
  <div class="p-4">
    <div class="d-flex justify-content-between mb-3">
      <h4 class="fw-bold mb-0">Wallet</h4>
      <button class="btn btn-primary" @click="openAdd">+ Tambah</button>
    </div>
    <div class="row g-3">
      <div class="col-md-4" v-for="w in wallets" :key="w.id_wallet">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between">
              <div>
                <h6 class="fw-bold">{{ w.nama_wallet }}</h6>
                <div class="text-muted small">Saldo Awal</div>
                <div class="fs-5 fw-bold text-primary">{{ formatRp(w.saldo_awal) }}</div>
              </div>
              <i class="bi bi-wallet2 fs-1 text-primary opacity-50"></i>
            </div>
            <div class="mt-2">
              <button class="btn btn-sm btn-outline-warning me-1" @click="openEdit(w)"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" @click="hapus(w.id_wallet)"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="modalWallet" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editId ? 'Edit' : 'Tambah' }} Wallet</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label">Nama Wallet</label>
              <input v-model="form.nama_wallet" type="text" class="form-control" />
            </div>
            <div class="mb-2">
              <label class="form-label">Saldo Awal</label>
              <input v-model="form.saldo_awal" type="number" class="form-control" />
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

const wallets = ref([])
const editId = ref(null)
const form = ref({ nama_wallet: '', saldo_awal: 0 })
const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)

const load = async () => { const res = await api.get('/wallets'); wallets.value = res.data.data }
onMounted(load)

const openAdd = () => { editId.value = null; form.value = { nama_wallet: '', saldo_awal: 0 }; new Modal(document.getElementById('modalWallet')).show() }
const openEdit = (w) => { editId.value = w.id_wallet; form.value = { nama_wallet: w.nama_wallet, saldo_awal: w.saldo_awal }; new Modal(document.getElementById('modalWallet')).show() }
const save = async () => {
  if (editId.value) await api.put(`/wallets/${editId.value}`, form.value)
  else await api.post('/wallets', form.value)
  Modal.getInstance(document.getElementById('modalWallet')).hide()
  await load(); Swal.fire('Berhasil', '', 'success')
}
const hapus = async (id) => {
  const c = await Swal.fire({ title: 'Hapus?', icon: 'warning', showCancelButton: true })
  if (c.isConfirmed) { await api.delete(`/wallets/${id}`); await load() }
}
</script>