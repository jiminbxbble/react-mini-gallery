import { api, ambilPesanError } from './api';

// Semua request di bawah ini otomatis membawa header "Authorization: Bearer <token>"
// berkat interceptor di src/services/api.js.

// GET /memori : ambil semua memori
export async function ambilSemuaMemori() {
  const response = await api.get('/memori');
  return response.data;
}

// POST /memori : tambah memori baru
export async function tambahMemori(data) {
  const response = await api.post('/memori', data);
  return response.data;
}

// PATCH /memori/:id : ubah memori
export async function ubahMemori(id, data) {
  const response = await api.patch(`/memori/${id}`, data);
  return response.data;
}

// DELETE /memori/:id : hapus memori
export async function hapusMemori(id) {
  const response = await api.delete(`/memori/${id}`);
  return response.data;
}

export { ambilPesanError };
