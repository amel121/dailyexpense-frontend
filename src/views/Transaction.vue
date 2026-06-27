<template>
  <div class="p-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="fw-bold mb-0">Transaksi</h4>
      <button class="btn btn-primary" @click="openAdd">+ Tambah</button>
    </div>

    <!-- Filter -->
    <div class="card border-0 shadow-sm mb-3 p-3">
      <div class="row g-2">
        <div class="col-md-3">
          <input v-model="filter.search" type="text" class="form-control" placeholder="Cari..." @input="load" />
        </div>
        <div class="col-md-2">
          <select v-model="filter.jenis" class="form-select" @change="load">
            <option value="">Semua Jenis</option>
            <option value="pemasukan">Pemasukan</option>
            <option value="pengeluaran">Pengeluaran</option>
          </select>
        </div>
        <div class="col-md-2">
          <input v-model="filter.start_date" type="date" class="form-control" @change="load" />
        </div>
        <div class="col-md-2">
          <input v-model="filter.end_date" type="date" class="form-control" @change="load" />
        </div>
        <div class="col-md-2">
          <select v-model="filter.id_wallet" class="form-select" @change="load">
            <option value="">Semua Wallet</option>
            <option v-for="w in wallets" :key="w.id_wallet" :value="w.id_wallet">{{ w.nama_wallet }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card border-0 shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Tanggal</th><th>Kategori</th><th>Wallet</th>
              <th>Deskripsi</th><th>Jenis</th><th>Nominal</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in transactions" :key="t.id_transaksi">
              <td>{{ t.tanggal }}</td>
              <td>{{ t.categories?.nama_kategori || '-' }}</td>
              <td>{{ t.wallets?.nama_wallet || '-' }}</td>
              <td>{{ t.deskripsi || '-' }}</td>
              <td><span :class="t.jenis === 'pemasukan' ? 'badge bg-success' : 'badge bg-danger'">{{ t.jenis }}</span></td>
              <td :class="t.jenis === 'pemasukan' ? 'text-success' : 'text-danger'" class="fw-bold">
                {{ t.jenis === 'pemasukan' ? '+' : '-' }}{{ formatRp(t.nominal) }}
              </td>
              <td>
                <button class="btn btn-sm btn-outline-warning me-1" @click="openEdit(t)"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" @click="hapus(t.id_transaksi)"><i class="bi bi-trash"></i></button>
              </td>
            </tr>
            <tr v-if="!transactions.length">
              <td colspan="7" class="text-center text-muted py-4">Belum ada transaksi</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade" id="modalTrx" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editId ? 'Edit' : 'Tambah' }} Transaksi</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label">Jenis</label>
              <select v-model="form.jenis" class="form-select" @change="filterKategori">
                <option value="pemasukan">Pemasukan</option>
                <option value="pengeluaran">Pengeluaran</option>
              </select>
            </div>
            <div class="mb-2">
              <label class="form-label">Kategori</label>
              <select v-model="form.id_kategori" class="form-select">
                <option v-for="c in filteredCategories" :key="c.id_kategori" :value="c.id_kategori">{{ c.nama_kategori }}</option>
              </select>
            </div>
            <div class="mb-2">
              <label class="form-label">Wallet</label>
              <select v-model="form.id_wallet" class="form-select">
                <option v-for="w in wallets" :key="w.id_wallet" :value="w.id_wallet">{{ w.nama_wallet }}</option>
              </select>
            </div>
            <div class="mb-2">
              <label class="form-label">Nominal</label>
              <input v-model="form.nominal" type="number" class="form-control" />
            </div>
            <div class="mb-2">
              <label class="form-label">Tanggal</label>
              <input v-model="form.tanggal" type="date" class="form-control" />
            </div>
            <div class="mb-2">
              <label class="form-label">Deskripsi</label>
              <textarea v-model="form.deskripsi" class="form-control" rows="2"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
            <button class="btn btn-primary" @click="save">Simpan</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Modal } from 'bootstrap'
import api from '../services/api'
import Swal from 'sweetalert2'

const transactions = ref([])
const categories = ref([])
const wallets = ref([])
const editId = ref(null)
const filter = ref({ search: '', jenis: '', start_date: '', end_date: '', id_wallet: '' })
const form = ref({ jenis: 'pengeluaran', id_kategori: '', id_wallet: '', nominal: '', tanggal: new Date().toISOString().split('T')[0], deskripsi: '' })

const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)
const filteredCategories = computed(() => categories.value.filter(c => c.jenis === form.value.jenis))

const load = async () => {
  const params = {}
  if (filter.value.search) params.search = filter.value.search
  if (filter.value.jenis) params.jenis = filter.value.jenis
  if (filter.value.start_date) params.start_date = filter.value.start_date
  if (filter.value.end_date) params.end_date = filter.value.end_date
  if (filter.value.id_wallet) params.id_wallet = filter.value.id_wallet
  const res = await api.get('/transactions', { params })
  transactions.value = res.data.data
}

onMounted(async () => {
  await load()
  const [catRes, walRes] = await Promise.all([api.get('/categories'), api.get('/wallets')])
  categories.value = catRes.data.data
  wallets.value = walRes.data.data
})

const openAdd = () => {
  editId.value = null
  form.value = { jenis: 'pengeluaran', id_kategori: '', id_wallet: '', nominal: '', tanggal: new Date().toISOString().split('T')[0], deskripsi: '' }
  new Modal(document.getElementById('modalTrx')).show()
}

const openEdit = (t) => {
  editId.value = t.id_transaksi
  form.value = { jenis: t.jenis, id_kategori: t.id_kategori, id_wallet: t.id_wallet, nominal: t.nominal, tanggal: t.tanggal, deskripsi: t.deskripsi }
  new Modal(document.getElementById('modalTrx')).show()
}

const save = async () => {
  try {
    if (editId.value) await api.put(`/transactions/${editId.value}`, form.value)
    else await api.post('/transactions', form.value)
    Modal.getInstance(document.getElementById('modalTrx')).hide()
    await load()
    Swal.fire('Berhasil', 'Transaksi disimpan', 'success')
  } catch (e) {
    Swal.fire('Error', e.response?.data?.message || 'Gagal menyimpan', 'error')
  }
}

const hapus = async (id) => {
  const confirm = await Swal.fire({ title: 'Hapus?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Ya', cancelButtonText: 'Batal' })
  if (confirm.isConfirmed) {
    await api.delete(`/transactions/${id}`)
    await load()
    Swal.fire('Dihapus', '', 'success')
  }
}
</script>