// Mengecilkan gambar di public/images supaya halaman lebih cepat dimuat.
// Cara pakai (dari folder frontend):  npm install -D sharp   lalu   node scripts/optimasi-gambar.mjs
// Gambar asli disalin dulu ke folder "images-asli" (di luar public), jadi aman dijalankan berulang kali.
import sharp from 'sharp';
import { copyFile, mkdir, readdir, rename, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';

const FOLDER = 'public/images';
const FOLDER_ASLI = 'images-asli';
const LEBAR_MAKS = 800; // kartu tampil sekitar 400 px, 800 px cukup tajam untuk layar retina
const KUALITAS_JPG = 75;

const kb = (byte) => `${(byte / 1024).toFixed(0)} KB`;

await mkdir(FOLDER_ASLI, { recursive: true });

let totalSebelum = 0;
let totalSesudah = 0;

for (const nama of await readdir(FOLDER)) {
  const ekstensi = extname(nama).toLowerCase();
  if (!['.jpg', '.jpeg', '.png'].includes(ekstensi)) continue;

  const tujuan = join(FOLDER, nama);
  const cadangan = join(FOLDER_ASLI, nama);
  if (!existsSync(cadangan)) await copyFile(tujuan, cadangan); // simpan gambar asli satu kali

  const sementara = `${tujuan}.tmp`;
  let proses = sharp(cadangan).rotate().resize({ width: LEBAR_MAKS, withoutEnlargement: true });
  proses =
    ekstensi === '.png'
      ? proses.png({ compressionLevel: 9 })
      : proses.jpeg({ quality: KUALITAS_JPG, mozjpeg: true });

  await proses.toFile(sementara);
  await rename(sementara, tujuan);

  const sebelum = (await stat(cadangan)).size;
  const sesudah = (await stat(tujuan)).size;
  totalSebelum += sebelum;
  totalSesudah += sesudah;
  console.log(`${nama}: ${kb(sebelum)} -> ${kb(sesudah)}`);
}

console.log(`TOTAL: ${kb(totalSebelum)} -> ${kb(totalSesudah)}`);
