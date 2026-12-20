// Fungsi-fungsi murni (tanpa React dan tanpa DOM) yang dipakai di Mini Gallery.
// Fungsi murni mudah diuji: masukan yang sama selalu menghasilkan keluaran yang sama.

// Batas yang sama dengan aturan validasi di backend (CreateMemoriDto)
export const BATAS = {
  judulMin: 3,
  judulMaks: 100,
  deskripsiMaks: 500,
};

/**
 * formatTanggal(iso)
 * KONTRAK
 *  - Menerima teks tanggal ISO, misalnya '2026-08-12' atau '2026-08-12T00:00:00.000Z'.
 *  - Mengembalikan tanggal berbahasa Indonesia, misalnya '12 Agustus 2026'.
 *  - Tidak boleh bergeser hari karena zona waktu (selalu dihitung dengan UTC).
 *  - Jika masukan kosong, bukan teks, atau bukan tanggal yang valid, mengembalikan '-'
 *    (bukan 'Invalid Date' dan tidak melempar error).
 */
export function formatTanggal(iso) {
  if (typeof iso !== 'string' || iso.trim() === '') return '-';

  const tanggal = new Date(iso);
  if (Number.isNaN(tanggal.getTime())) return '-';

  return tanggal.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * cariMemori(daftar, kata)
 * KONTRAK
 *  - Mengembalikan memori yang judul, deskripsi, ATAU kategori-nya mengandung `kata`.
 *  - Pencarian tidak membedakan huruf besar/kecil dan mengabaikan spasi di awal/akhir kata.
 *  - Jika `kata` kosong (atau hanya spasi, atau bukan teks), semua memori dikembalikan.
 *  - Jika tidak ada yang cocok, mengembalikan array kosong.
 *  - Tidak mengubah array asli. Jika `daftar` bukan array, mengembalikan array kosong.
 */
export function cariMemori(daftar, kata) {
  if (!Array.isArray(daftar)) return [];

  const kunci = typeof kata === 'string' ? kata.trim().toLowerCase() : '';
  if (kunci === '') return daftar;

  return daftar.filter((memori) =>
    [memori.judul, memori.deskripsi, memori.kategori].some(
      (teks) => typeof teks === 'string' && teks.toLowerCase().includes(kunci)
    )
  );
}

/**
 * validasiFormMemori({ judul, tanggal, kategori, deskripsi })
 * KONTRAK
 *  - Mengembalikan null jika data valid.
 *  - Jika tidak valid, mengembalikan SATU teks pesan error dengan urutan pengecekan:
 *      1. judul, tanggal, kategori, atau deskripsi kosong (judul/deskripsi berisi spasi saja dianggap kosong)
 *      2. judul kurang dari 3 karakter (setelah spasi di tepi dibuang)
 *      3. judul lebih dari 100 karakter
 *      4. deskripsi lebih dari 500 karakter
 *  - Tidak melempar error walau masukan kosong atau bernilai null/undefined.
 */
export function validasiFormMemori(data) {
  const { judul, tanggal, kategori, deskripsi } = data || {};
  const judulBersih = typeof judul === 'string' ? judul.trim() : '';
  const deskripsiBersih = typeof deskripsi === 'string' ? deskripsi.trim() : '';

  if (!judulBersih || !tanggal || !kategori || !deskripsiBersih) {
    return 'Judul, tanggal, kategori, dan deskripsi wajib diisi.';
  }
  if (judulBersih.length < BATAS.judulMin) {
    return `Judul minimal ${BATAS.judulMin} karakter.`;
  }
  if (judulBersih.length > BATAS.judulMaks) {
    return `Judul maksimal ${BATAS.judulMaks} karakter.`;
  }
  if (deskripsiBersih.length > BATAS.deskripsiMaks) {
    return `Deskripsi maksimal ${BATAS.deskripsiMaks} karakter.`;
  }
  return null;
}
