// Entity: bentuk data "Memori" yang dikelola backend Mini Gallery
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
  dibuatPada: Date; // Date, diisi server saat data dibuat
}
