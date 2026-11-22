// Bentuk data "Memori" yang dikirim API ke frontend.
// Tabelnya sendiri didefinisikan di prisma/schema.prisma (model Memori).
export class Memori {
  id: number; // number
  judul: string; // string
  tanggal: string; // string, format YYYY-MM-DD
  kategori: string; // string: Liburan, Keluarga, Momen Spesial, Lainnya
  jenis: string; // string: Foto atau Video
  gambar: string; // string, lokasi gambar di frontend
  alt: string; // string, teks alternatif gambar
  deskripsi: string; // string
  favorit: boolean; // boolean
  dibuatPada: Date; // Date, diisi database saat data dibuat
  diubahPada: Date; // Date, diperbarui otomatis oleh Prisma saat data diubah
}
