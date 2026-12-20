import { describe, it, expect } from 'vitest';
import { formatTanggal, cariMemori, validasiFormMemori } from './memoriUtils';

// Pola tiap test: Arrange (siapkan), Act (jalankan), Assert (periksa)

describe('formatTanggal', () => {
  it('mengubah YYYY-MM-DD menjadi tanggal bahasa Indonesia (happy path)', () => {
    // Arrange
    const masukan = '2026-08-12';
    // Act
    const hasil = formatTanggal(masukan);
    // Assert
    expect(hasil).toBe('12 Agustus 2026');
  });

  it('menerima format ISO lengkap dengan jam', () => {
    const masukan = '2026-09-03T00:00:00.000Z';
    const hasil = formatTanggal(masukan);
    expect(hasil).toBe('3 September 2026');
  });

  it('tidak bergeser hari di batas awal dan akhir tahun (edge case zona waktu)', () => {
    const awalTahun = formatTanggal('2026-01-01');
    const akhirTahun = formatTanggal('2026-12-31');
    expect(awalTahun).toBe('1 Januari 2026');
    expect(akhirTahun).toBe('31 Desember 2026');
  });

  it('mengembalikan "-" untuk teks kosong atau hanya spasi (edge case)', () => {
    expect(formatTanggal('')).toBe('-');
    expect(formatTanggal('   ')).toBe('-');
  });

  it('mengembalikan "-" untuk teks yang bukan tanggal (input tidak valid)', () => {
    expect(formatTanggal('bukan-tanggal')).toBe('-');
  });

  it('mengembalikan "-" untuk null, undefined, dan angka tanpa error (input tidak valid)', () => {
    expect(formatTanggal(null)).toBe('-');
    expect(formatTanggal(undefined)).toBe('-');
    expect(formatTanggal(20260812)).toBe('-');
  });
});

describe('cariMemori', () => {
  const daftar = [
    { id: 1, judul: 'Liburan ke Pantai', deskripsi: 'Bermain pasir bersama keluarga', kategori: 'Liburan' },
    { id: 2, judul: 'Hari Wisuda', deskripsi: 'Foto bersama teman kuliah', kategori: 'Momen Spesial' },
    { id: 3, judul: 'Ulang Tahun Adik', deskripsi: 'Meniup lilin', kategori: 'Keluarga' },
  ];

  it('mengembalikan memori yang judulnya mengandung kata kunci (happy path)', () => {
    const hasil = cariMemori(daftar, 'pantai');
    expect(hasil).toHaveLength(1);
    expect(hasil[0].id).toBe(1);
  });

  it('tidak membedakan huruf besar dan kecil', () => {
    const hasil = cariMemori(daftar, 'WISUDA');
    expect(hasil.map((m) => m.id)).toEqual([2]);
  });

  it('juga mencari di deskripsi dan kategori', () => {
    expect(cariMemori(daftar, 'lilin').map((m) => m.id)).toEqual([3]);
    expect(cariMemori(daftar, 'spesial').map((m) => m.id)).toEqual([2]);
  });

  it('mengabaikan spasi di awal dan akhir kata kunci', () => {
    const hasil = cariMemori(daftar, '  pantai  ');
    expect(hasil.map((m) => m.id)).toEqual([1]);
  });

  it('mengembalikan semua memori jika kata kunci kosong atau hanya spasi (edge case)', () => {
    expect(cariMemori(daftar, '')).toEqual(daftar);
    expect(cariMemori(daftar, '   ')).toEqual(daftar);
    expect(cariMemori(daftar, undefined)).toEqual(daftar);
  });

  it('mengembalikan array kosong jika tidak ada yang cocok (edge case)', () => {
    const hasil = cariMemori(daftar, 'gunung');
    expect(hasil).toEqual([]);
  });

  it('tidak mengubah array asli', () => {
    const salinan = JSON.parse(JSON.stringify(daftar));
    cariMemori(daftar, 'pantai');
    expect(daftar).toEqual(salinan);
  });

  it('mengembalikan array kosong jika daftar bukan array (input tidak valid)', () => {
    expect(cariMemori(null, 'pantai')).toEqual([]);
    expect(cariMemori(undefined, 'pantai')).toEqual([]);
  });
});

describe('validasiFormMemori', () => {
  const dataValid = {
    judul: 'Makan Malam Keluarga',
    tanggal: '2026-10-05',
    kategori: 'Keluarga',
    deskripsi: 'Makan malam bersama di rumah nenek.',
  };

  it('mengembalikan null jika semua data valid (happy path)', () => {
    const hasil = validasiFormMemori(dataValid);
    expect(hasil).toBeNull();
  });

  it('menolak jika judul kosong', () => {
    const hasil = validasiFormMemori({ ...dataValid, judul: '' });
    expect(hasil).toBe('Judul, tanggal, kategori, dan deskripsi wajib diisi.');
  });

  it('menganggap judul yang hanya berisi spasi sebagai kosong (edge case)', () => {
    const hasil = validasiFormMemori({ ...dataValid, judul: '     ' });
    expect(hasil).toBe('Judul, tanggal, kategori, dan deskripsi wajib diisi.');
  });

  it('menolak jika tanggal, kategori, atau deskripsi kosong', () => {
    const pesan = 'Judul, tanggal, kategori, dan deskripsi wajib diisi.';
    expect(validasiFormMemori({ ...dataValid, tanggal: '' })).toBe(pesan);
    expect(validasiFormMemori({ ...dataValid, kategori: '' })).toBe(pesan);
    expect(validasiFormMemori({ ...dataValid, deskripsi: '  ' })).toBe(pesan);
  });

  it('menolak judul kurang dari 3 karakter setelah spasi dibuang (edge case batas bawah)', () => {
    expect(validasiFormMemori({ ...dataValid, judul: ' Hi ' })).toBe('Judul minimal 3 karakter.');
    expect(validasiFormMemori({ ...dataValid, judul: 'Hai' })).toBeNull(); // tepat 3 karakter lolos
  });

  it('menolak judul lebih dari 100 karakter (edge case batas atas)', () => {
    const judul101 = 'a'.repeat(101);
    const judul100 = 'a'.repeat(100);
    expect(validasiFormMemori({ ...dataValid, judul: judul101 })).toBe('Judul maksimal 100 karakter.');
    expect(validasiFormMemori({ ...dataValid, judul: judul100 })).toBeNull();
  });

  it('menolak deskripsi lebih dari 500 karakter', () => {
    const hasil = validasiFormMemori({ ...dataValid, deskripsi: 'x'.repeat(501) });
    expect(hasil).toBe('Deskripsi maksimal 500 karakter.');
  });

  it('tidak melempar error untuk masukan null atau tanpa isi (input tidak valid)', () => {
    const pesan = 'Judul, tanggal, kategori, dan deskripsi wajib diisi.';
    expect(validasiFormMemori(null)).toBe(pesan);
    expect(validasiFormMemori(undefined)).toBe(pesan);
    expect(validasiFormMemori({})).toBe(pesan);
  });
});
