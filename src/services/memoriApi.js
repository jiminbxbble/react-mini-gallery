import axios from 'axios';

// Alamat backend NestJS. Jalankan backend lebih dulu (npm run start:dev di folder backend)
const API_URL = 'http://localhost:3000/memori';

// GET /memori : ambil semua memori
export async function ambilSemuaMemori() {
  const response = await axios.get(API_URL, { timeout: 10000 });
  return response.data;
}

// POST /memori : tambah memori baru
export async function tambahMemori(data) {
  const response = await axios.post(API_URL, data);
  return response.data;
}

// PATCH /memori/:id : ubah memori
export async function ubahMemori(id, data) {
  const response = await axios.patch(`${API_URL}/${id}`, data);
  return response.data;
}

// DELETE /memori/:id : hapus memori
export async function hapusMemori(id) {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
}

// Mengubah error Axios menjadi pesan yang mudah dibaca pengguna
export function ambilPesanError(err) {
  if (err.response) {
    // Server menjawab dengan error (400 validasi, 404 tidak ditemukan, 409 duplikat, dst)
    const pesan = err.response.data && err.response.data.message;
    if (Array.isArray(pesan)) return pesan.join('. ');
    if (typeof pesan === 'string') return pesan;
    return `Server menjawab dengan error (kode ${err.response.status}).`;
  }
  // Tidak ada jawaban: backend belum jalan atau koneksi putus
  return 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.';
}
