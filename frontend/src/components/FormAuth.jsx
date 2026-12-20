import { useState } from 'react';
import { daftarAkun, masukAkun } from '../services/authApi';
import { ambilPesanError } from '../services/api';

// Komponen form Login & Register untuk mengakses halaman privat Mini Gallery
function FormAuth({ onLoginSukses }) {
  const [mode, setMode] = useState('login'); // 'login' atau 'register'
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pesanError, setPesanError] = useState('');
  const [pesanSukses, setPesanSukses] = useState('');
  const [sedangMengirim, setSedangMengirim] = useState(false);

  const gantiMode = (modeBaru) => {
    setMode(modeBaru);
    setPesanError('');
    setPesanSukses('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPesanError('');
    setPesanSukses('');

    if (mode === 'register' && nama.trim().length < 2) {
      setPesanError('Nama minimal 2 karakter.');
      return;
    }
    if (email.trim() === '' || password === '') {
      setPesanError('Email dan password wajib diisi.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setPesanError('Password minimal 6 karakter.');
      return;
    }

    setSedangMengirim(true);
    try {
      if (mode === 'register') {
        const hasil = await daftarAkun({
          nama: nama.trim(),
          email: email.trim(),
          password,
        });
        setPesanSukses(hasil.message || 'Registrasi berhasil! Silakan login.');
        setPassword('');
        setMode('login');
      } else {
        const hasil = await masukAkun({
          email: email.trim(),
          password,
        });
        onLoginSukses(hasil.user);
      }
    } catch (err) {
      setPesanError(ambilPesanError(err));
    } finally {
      setSedangMengirim(false);
    }
  };

  return (
    <section className="auth-kartu" aria-label="Autentikasi pengguna">
      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`auth-tab ${mode === 'login' ? 'auth-tab-aktif' : ''}`}
          onClick={() => gantiMode('login')}
        >
          Masuk
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={`auth-tab ${mode === 'register' ? 'auth-tab-aktif' : ''}`}
          onClick={() => gantiMode('register')}
        >
          Daftar Akun
        </button>
      </div>

      <h2>{mode === 'login' ? 'Masuk ke Mini Gallery' : 'Buat Akun Baru'}</h2>
      <p className="auth-deskripsi">
        {mode === 'login'
          ? 'Login untuk mendapatkan JWT token dan mengelola koleksi memori kamu.'
          : 'Password kamu akan di-hash dengan bcrypt sebelum disimpan ke database.'}
      </p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {mode === 'register' && (
          <div className="form-field">
            <label htmlFor="auth-nama">Nama Lengkap</label>
            <input
              id="auth-nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Nadia Putri"
              autoComplete="name"
            />
          </div>
        )}

        <div className="form-field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contoh@email.com"
            autoComplete="email"
          />
        </div>

        <div className="form-field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          />
        </div>

        {pesanSukses && (
          <p className="pesan-sukses" role="status">
            {pesanSukses}
          </p>
        )}

        {pesanError && (
          <p className="pesan-error" role="alert">
            {pesanError}
          </p>
        )}

        <button type="submit" className="btn btn-tambah auth-submit" disabled={sedangMengirim}>
          {sedangMengirim
            ? 'Memproses...'
            : mode === 'login'
              ? 'Masuk'
              : 'Daftar Sekarang'}
        </button>
      </form>
    </section>
  );
}

export default FormAuth;
