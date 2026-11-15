import { useState, useEffect, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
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

// Pilihan kategori untuk form (harus sama dengan aturan @IsIn di backend)
const KATEGORI = ['Liburan', 'Keluarga', 'Momen Spesial', 'Lainnya'];

function App() {
  // State utama: daftar memori sekarang diambil dari backend NestJS
  const [daftarMemori, setDaftarMemori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [memoriDiedit, setMemoriDiedit] = useState(null); // null = mode tambah
  const [notifikasi, setNotifikasi] = useState(null); // { pesan, tipe }

  const tampilNotif = (pesan, tipe = 'sukses') => {
    setNotifikasi({ pesan, tipe });
    setTimeout(() => setNotifikasi(null), 3000);
  };

  // GET: ambil semua memori dari backend (pola loading / success / error)
  const muatMemori = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ambilSemuaMemori();
      setDaftarMemori(data);
    } catch (err) {
      setError(ambilPesanError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muatMemori();
  }, [muatMemori]);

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
      />

      <main className="konten">
        {notifikasi && (
          <div className={`notifikasi notifikasi-${notifikasi.tipe}`} role="status">
            {notifikasi.pesan}
          </div>
        )}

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
      </main>

      <Footer nama="Mini Gallery" tahun={new Date().getFullYear()} />
    </div>
  );
}

export default App;
