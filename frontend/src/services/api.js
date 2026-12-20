import axios from 'axios';

const KUNCI_TOKEN = 'mini_gallery_token';
const KUNCI_USER = 'mini_gallery_user';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

// Instance Axios bersama untuk semua request ke backend NestJS
export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Interceptor request: otomatis melampirkan header "Authorization: Bearer <token>"
// pada setiap request jika pengguna sudah login.
api.interceptors.request.use((config) => {
  const token = ambilToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper penyimpanan sesi login di localStorage
export function simpanSesi(accessToken, user) {
  localStorage.setItem(KUNCI_TOKEN, accessToken);
  localStorage.setItem(KUNCI_USER, JSON.stringify(user));
}

export function ambilToken() {
  return localStorage.getItem(KUNCI_TOKEN);
}

export function ambilUser() {
  const mentah = localStorage.getItem(KUNCI_USER);
  if (!mentah) return null;
  try {
    return JSON.parse(mentah);
  } catch {
    return null;
  }
}

export function hapusSesi() {
  localStorage.removeItem(KUNCI_TOKEN);
  localStorage.removeItem(KUNCI_USER);
}

// Mengubah error Axios menjadi pesan yang mudah dibaca pengguna
export function ambilPesanError(err) {
  if (err.response) {
    if (err.response.status === 429) {
      return 'Terlalu banyak percobaan (429 Too Many Requests). Silakan tunggu 1 menit lalu coba lagi.';
    }
    const pesan = err.response.data && err.response.data.message;
    if (Array.isArray(pesan)) return pesan.join('. ');
    if (typeof pesan === 'string') return pesan;
    return `Server menjawab dengan error (kode ${err.response.status}).`;
  }
  return 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.';
}
