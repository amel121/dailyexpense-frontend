<template>
  <div class="p-4">
    <h4 class="fw-bold mb-4">Profil</h4>
    <div class="row">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm p-4">
          <div class="text-center mb-3">
            <img :src="user.foto || 'https://ui-avatars.com/api/?name=' + user.nama" class="rounded-circle" width="80" height="80" />
            <h5 class="mt-2 mb-0">{{ user.nama }}</h5>
            <small class="text-muted">@{{ user.username }}</small>
          </div>
          <div class="mb-2">
            <label class="form-label">Nama</label>
            <input v-model="form.nama" type="text" class="form-control" />
          </div>
          <div class="mb-2">
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="form-control" />
          </div>
          <button class="btn btn-primary w-100" @click="update">Simpan Profil</button>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm p-4">
          <h6 class="fw-bold mb-3">Ganti Password</h6>
          <div class="mb-2">
            <label class="form-label">Password Lama</label>
            <input v-model="passForm.password_lama" type="password" class="form-control" />
          </div>
          <div class="mb-2">
            <label class="form-label">Password Baru</label>
            <input v-model="passForm.password_baru" type="password" class="form-control" />
          </div>
          <button class="btn btn-warning w-100" @click="changePass">Ganti Password</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const user = ref(authStore.user || {})
const form = ref({ nama: user.value.nama, email: user.value.email })
const passForm = ref({ password_lama: '', password_baru: '' })

const update = async () => {
  try {
    await api.put('/auth/profile', form.value)
    await authStore.fetchProfile()
    user.value = authStore.user
    Swal.fire('Berhasil', 'Profil diperbarui', 'success')
  } catch (e) {
    Swal.fire('Error', e.response?.data?.message || 'Gagal', 'error')
  }
}

const changePass = async () => {
  try {
    await api.put('/auth/change-password', passForm.value)
    passForm.value = { password_lama: '', password_baru: '' }
    Swal.fire('Berhasil', 'Password diubah', 'success')
  } catch (e) {
    Swal.fire('Error', e.response?.data?.message || 'Gagal', 'error')
  }
}
</script>