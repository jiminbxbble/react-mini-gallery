import { useState, useEffect, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
import FormAuth from './components/FormAuth';
import RingkasanMemori from './components/RingkasanMemori';
import FormTambahMemori from './components/FormTambahMemori';
import DaftarMemori from './components/DaftarMemori';
import InspirasiFoto from './components/InspirasiFoto';
import Footer from './components/Footer';
import {
  ambilSemuaMemori,
  tambahMemori,
  ubahMemori,
  hapusMemori,
  ambilPesanError,
} from './services/memoriApi';
import { ambilToken, ambilUser } from './services/api';
import { ambilProfilSaya, keluarAkun } from './services/authApi';

// Pilihan kategori untuk form (harus sama dengan aturan @IsIn di backend)
const KATEGORI = ['Liburan', 'Keluarga', 'Momen Spesial', 'Lainnya'];

function App() {
  // State autentikasi (Pekan 11: JWT Auth)
  const [user, setUser] = useState(() => (ambilToken() ? ambilUser() : null));
  const [cekSesi, setCekSesi] = useState(() => Boolean(ambilToken()));

  // State utama: daftar memori sekarang diambil dari endpoint privat /memori
  const [daftarMemori, setDaftarMemori] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [memoriDiedit, setMemoriDiedit] = useState(null); // null = mode tambah
  const [notifikasi, setNotifikasi] = useState(null); // { pesan, tipe }

  const tampilNotif = (pesan, tipe = 'sukses') => {
    setNotifikasi({ pesan, tipe });
    setTimeout(() => setNotifikasi(null), 3500);
  };

  const handleLogout = useCallback((pesan = 'Kamu telah keluar dari akun.') => {
    keluarAkun();
    setUser(null);
    setDaftarMemori([]);
    setMemoriDiedit(null);
    setError(null);
    tampilNotif(pesan, 'sukses');
  }, []);

  // Verifikasi token tersimpan saat aplikasi pertama kali dibuka
  useEffect(() => {
    if (!ambilToken()) {
      setCekSesi(false);
      return;
    }

    let aktif = true;
    ambilProfilSaya()
      .then((profil) => {
        if (aktif) setUser(profil);
      })
      .catch(() => {
        if (aktif) {
          keluarAkun();
          setUser(null);
        }
      })
      .finally(() => {
        if (aktif) setCekSesi(false);
      });

    return () => {
      aktif = false;
    };
  }, []);

  // GET: ambil semua memori dari backend (otomatis membawa Authorization: Bearer <token>)
  const muatMemori = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ambilSemuaMemori();
      setDaftarMemori(data);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        handleLogout('Sesi login kedaluwarsa. Silakan masuk kembali.');
        return;
      }
      setError(ambilPesanError(err));
    } finally {
      setLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    if (user) {
      muatMemori();
    }
  }, [user, muatMemori]);

  const handleLoginSukses = (userLogin) => {
    setUser(userLogin);
    tampilNotif(`Selamat datang, ${userLogin.nama}!`);
  };

  // POST (tambah) atau PATCH (ubah), tergantung mode form.
  // Mengembalikan null jika berhasil, atau teks pesan error dari server jika gagal.
  const simpanMemori = async (data) => {
    try {
      if (memoriDiedit) {
        const diperbarui = await ubahMemori(memoriDiedit.id, data);
        setDaftarMemori((sebelumnya) =>
          sebelumnya.map((m) => (m.id === diperbarui.id ? diperbarui : m))
        );
        setMemoriDiedit(null);
        tampilNotif('Memori berhasil diperbarui.');
      } else {
        const baru = await tambahMemori(data);
        setDaftarMemori((sebelumnya) => [baru, ...sebelumnya]);
        tampilNotif('Memori berhasil ditambahkan.');
      }
      return null;
    } catch (err) {
      if (err.response && err.response.status === 401) {
        handleLogout('Sesi login kedaluwarsa. Silakan masuk kembali.');
      }
      return ambilPesanError(err);
    }
  };

  // DELETE: hapus di backend, lalu hapus dari state
  const hapusMemoriById = async (id) => {
    try {
      await hapusMemori(id);
      setDaftarMemori((sebelumnya) => sebelumnya.filter((m) => m.id !== id));
      if (memoriDiedit && memoriDiedit.id === id) setMemoriDiedit(null);
      tampilNotif('Memori berhasil dihapus.');
    } catch (err) {
      if (err.response && err.response.status === 401) {
        handleLogout('Sesi login kedaluwarsa. Silakan masuk kembali.');
        return;
      }
      tampilNotif(ambilPesanError(err), 'error');
    }
  };

  // Masuk mode edit: isi form dengan data memori yang dipilih
  const mulaiEdit = (memori) => {
    setMemoriDiedit(memori);
    const form = document.getElementById('form-memori');
    if (form) form.scrollIntoView({ behavior: 'smooth' });
  };

  // Nilai turunan dari state
  const jumlahVideo = daftarMemori.filter((m) => m.jenis === 'Video').length;
  const jumlahFoto = daftarMemori.length - jumlahVideo;

  return (
    <div className="app">
      <Header
        judul="Mini Gallery"
        subjudul="Simpan dan nikmati kembali memori berharga kamu"
        user={user}
        onLogout={() => handleLogout()}
      />

      <main className="konten">
        {notifikasi && (
          <div className={`notifikasi notifikasi-${notifikasi.tipe}`} role="status">
            {notifikasi.pesan}
          </div>
        )}

        {cekSesi ? (
          <div className="status status-loading" role="status">
            <span className="spinner" aria-hidden="true"></span>
            Memeriksa sesi login...
          </div>
        ) : !user ? (
          <FormAuth onLoginSukses={handleLoginSukses} />
        ) : (
          <>
            <RingkasanMemori
              total={daftarMemori.length}
              jumlahFoto={jumlahFoto}
              jumlahVideo={jumlahVideo}
            />

            {/* key berubah saat pindah mode/ganti memori, agar isi form ikut diganti */}
            <FormTambahMemori
              key={memoriDiedit ? memoriDiedit.id : 'baru'}
              daftarKategori={KATEGORI}
              memoriDiedit={memoriDiedit}
              onSimpan={simpanMemori}
              onBatal={() => setMemoriDiedit(null)}
            />

            <h2 className="judul-bagian">Daftar Memori</h2>

            {/* Kondisi 1: LOADING */}
            {loading && (
              <div className="status status-loading" role="status">
                <span className="spinner" aria-hidden="true"></span>
                Memuat memori dari server...
              </div>
            )}

            {/* Kondisi 2: ERROR */}
            {!loading && error && (
              <div className="status status-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn btn-coba-lagi" onClick={muatMemori}>
                  Coba Lagi
                </button>
              </div>
            )}

            {/* Kondisi 3: SUCCESS */}
            {!loading && !error && (
              <DaftarMemori daftar={daftarMemori} onHapus={hapusMemoriById} onEdit={mulaiEdit} />
            )}

            <InspirasiFoto />
          </>
        )}
      </main>

      <Footer nama="Mini Gallery" tahun={new Date().getFullYear()} />
    </div>
  );
}

export default App;
