import { api, simpanSesi, hapusSesi } from './api';

// POST /auth/register : daftar akun baru
export async function daftarAkun({ nama, email, password }) {
  const response = await api.post('/auth/register', { nama, email, password });
  return response.data;
}

// POST /auth/login : login dan simpan JWT accessToken + data user
export async function masukAkun({ email, password }) {
  const response = await api.post('/auth/login', { email, password });
  const { accessToken, user } = response.data;
  simpanSesi(accessToken, user);
  return response.data;
}

// GET /auth/me : verifikasi token dan ambil profil user yang sedang login
export async function ambilProfilSaya() {
  const response = await api.get('/auth/me');
  return response.data;
}

// Logout lokal: hapus token dan data user dari localStorage
export function keluarAkun() {
  hapusSesi();
}
