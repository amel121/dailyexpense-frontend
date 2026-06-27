<template>
  <div class="p-4">
    <div class="d-flex justify-content-between mb-3">
      <h4 class="fw-bold mb-0">Kategori</h4>
      <button class="btn btn-primary" @click="openAdd">+ Tambah</button>
    </div>
    <div class="row g-3">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-success text-white">Pemasukan</div>
          <ul class="list-group list-group-flush">
            <li v-for="c in pemasukan" :key="c.id_kategori" class="list-group-item d-flex justify-content-between">
              <span>{{ c.nama_kategori }}</span>
              <div>
                <button class="btn btn-sm btn-outline-warning me-1" @click="openEdit(c)"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" @click="hapus(c.id_kategori)"><i class="bi bi-trash"></i></button>
              </div>
            </li>
            <li v-if="!pemasukan.length" class="list-group-item text-muted">Belum ada kategori</li>
          </ul>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-danger text-white">Pengeluaran</div>
          <ul class="list-group list-group-flush">
            <li v-for="c in pengeluaran" :key="c.id_kategori" class="list-group-item d-flex justify-content-between">
              <span>{{ c.nama_kategori }}</span>
              <div>
                <button class="btn btn-sm btn-outline-warning me-1" @click="openEdit(c)"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" @click="hapus(c.id_kategori)"><i class="bi bi-trash"></i></button>
              </div>
            </li>
            <li v-if="!pengeluaran.length" class="list-group-item text-muted">Belum ada kategori</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="modal fade" id="modalCat" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editId ? 'Edit' : 'Tambah' }} Kategori</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label">Nama Kategori</label>
              <input v-model="form.nama_kategori" type="text" class="form-control" />
            </div>
            <div class="mb-2">
              <label class="form-label">Jenis</label>
              <select v-model="form.jenis" class="form-select">
                <option value="pemasukan">Pemasukan</option>
                <option value="pengeluaran">Pengeluaran</option>
              </select>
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
import { ref, computed, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import api from '../services/api'
import Swal from 'sweetalert2'

const categories = ref([])
const editId = ref(null)
const form = ref({ nama_kategori: '', jenis: 'pengeluaran' })

const pemasukan = computed(() => categories.value.filter(c => c.jenis === 'pemasukan'))
const pengeluaran = computed(() => categories.value.filter(c => c.jenis === 'pengeluaran'))

const load = async () => {
  const res = await api.get('/categories')
  categories.value = res.data.data
}
onMounted(load)

const openAdd = () => {
  editId.value = null
  form.value = { nama_kategori: '', jenis: 'pengeluaran' }
  new Modal(document.getElementById('modalCat')).show()
}
const openEdit = (c) => {
  editId.value = c.id_kategori
  form.value = { nama_kategori: c.nama_kategori, jenis: c.jenis }
  new Modal(document.getElementById('modalCat')).show()
}
const save = async () => {
  if (editId.value) await api.put(`/categories/${editId.value}`, form.value)
  else await api.post('/categories', form.value)
  Modal.getInstance(document.getElementById('modalCat')).hide()
  await load()
  Swal.fire('Berhasil', '', 'success')
}
const hapus = async (id) => {
  const c = await Swal.fire({ title: 'Hapus?', icon: 'warning', showCancelButton: true })
  if (c.isConfirmed) { await api.delete(`/categories/${id}`); await load() }
}
</script>