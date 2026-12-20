import { useMemo, useState } from 'react';
import DaftarMemori from './DaftarMemori';
import { useDebounce } from '../hooks/useDebounce';
import { cariMemori } from '../utils/memoriUtils';
import './Pencarian.css';

// Jumlah kartu yang ditampilkan di awal, dan yang ditambahkan setiap klik "Muat lebih banyak"
const PER_HALAMAN = 6;

// Props: daftar (array memori), onEdit (function), onHapus (function)
// Membungkus DaftarMemori dengan: kotak pencarian (debounce) dan tombol "Muat lebih banyak".
function DaftarDenganPencarian({ daftar, onEdit, onHapus }) {
  const [kata, setKata] = useState('');
  const [jumlahTampil, setJumlahTampil] = useState(PER_HALAMAN);

  // OPTIMISASI 1 - Debounce: pencarian baru diproses 300 ms setelah pengguna berhenti mengetik
  const kataTertunda = useDebounce(kata, 300);
  const sedangMenunggu = kata !== kataTertunda;

  // OPTIMISASI 2 - useMemo: penyaringan hanya dihitung ulang jika daftar atau kata pencarian berubah
  const hasil = useMemo(() => cariMemori(daftar, kataTertunda), [daftar, kataTertunda]);

  // Jika kata pencarian (setelah debounce) berubah, mulai lagi dari PER_HALAMAN kartu pertama.
  // (Pola resmi React untuk menyesuaikan state saat nilai berubah, tanpa useEffect.)
  const [kataSebelumnya, setKataSebelumnya] = useState(kataTertunda);
  if (kataSebelumnya !== kataTertunda) {
    setKataSebelumnya(kataTertunda);
    setJumlahTampil(PER_HALAMAN);
  }

  // OPTIMISASI 3 - Load more: hanya sebagian kartu yang dirender, sisanya menunggu diminta
  const tampil = hasil.slice(0, jumlahTampil);
  const sisa = hasil.length - tampil.length;

  return (
    <section className="pencarian-daftar">
      {daftar.length > 0 && (
        <div className="pencarian">
          <label htmlFor="cari-memori">Cari memori</label>
          <input
            id="cari-memori"
            type="search"
            value={kata}
            onChange={(e) => setKata(e.target.value)}
            placeholder="Ketik judul, deskripsi, atau kategori..."
          />
          <p className="pencarian-info" role="status" aria-live="polite">
            {sedangMenunggu
              ? 'Mencari...'
              : `Menampilkan ${tampil.length} dari ${hasil.length} memori`}
          </p>
        </div>
      )}

      {daftar.length > 0 && hasil.length === 0 ? (
        <div className="kosong">
          <p>Tidak ada memori yang cocok</p>
          <p className="kosong-petunjuk">Coba kata kunci lain.</p>
        </div>
      ) : (
        <DaftarMemori daftar={tampil} onEdit={onEdit} onHapus={onHapus} />
      )}

      {sisa > 0 && (
        <div className="muat-lebih">
          <button
            type="button"
            className="btn btn-muat-lebih"
            onClick={() => setJumlahTampil((jumlah) => jumlah + PER_HALAMAN)}
          >
            Muat lebih banyak ({sisa} lagi)
          </button>
        </div>
      )}
    </section>
  );
}

export default DaftarDenganPencarian;
