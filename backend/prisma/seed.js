// Mengisi data awal Mini Gallery. Jalankan: node prisma/seed.js
// Aman dijalankan berulang kali (data yang sama akan dilewati).
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const dataAwal = [
  {
    judul: 'Liburan ke Pantai',
    tanggal: new Date('2026-08-12'),
    kategori: 'Liburan',
    jenis: 'Foto',
    gambar: '/images/pantai.jpg',
    alt: 'Foto liburan keluarga di pantai',
    deskripsi: 'Momen liburan bersama keluarga di pantai, menikmati suasana sore dan deburan ombak.',
    favorit: false,
  },
  {
    judul: 'Hari Wisuda',
    tanggal: new Date('2026-09-03'),
    kategori: 'Momen Spesial',
    jenis: 'Foto',
    gambar: '/images/pantai2.jpg',
    alt: 'Foto wisuda bersama teman kuliah',
    deskripsi: 'Foto bersama teman-teman kuliah di hari wisuda. Akhirnya semua perjuangan terbayar.',
    favorit: true,
  },
  {
    judul: 'Ulang Tahun Adik',
    tanggal: new Date('2026-09-20'),
    kategori: 'Keluarga',
    jenis: 'Video',
    gambar: '/images/pantai3.jpg',
    alt: 'Video singkat pesta ulang tahun adik',
    deskripsi: 'Video singkat saat adik meniup lilin di pesta ulang tahunnya bersama keluarga.',
    favorit: false,
  },
];

async function main() {
  const hasil = await prisma.memori.createMany({ data: dataAwal, skipDuplicates: true });
  console.log(`Seed selesai: ${hasil.count} data baru ditambahkan.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
