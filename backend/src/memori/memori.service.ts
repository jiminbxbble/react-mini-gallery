import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateMemoriDto } from './dto/create-memori.dto';
import { UpdateMemoriDto } from './dto/update-memori.dto';
import { Memori } from './entities/memori.entity';

@Injectable()
export class MemoriService {
  // Data disimpan sementara di array (di memori server), hilang saat server di-restart
  private daftarMemori: Memori[] = [
    {
      id: 1,
      judul: 'Liburan ke Pantai',
      tanggal: '2026-08-12',
      kategori: 'Liburan',
      jenis: 'Foto',
      gambar: '/images/pantai.jpg',
      alt: 'Foto liburan keluarga di pantai',
      deskripsi: 'Momen liburan bersama keluarga di pantai, menikmati suasana sore dan deburan ombak.',
      favorit: false,
      dibuatPada: new Date(),
    },
    {
      id: 2,
      judul: 'Hari Wisuda',
      tanggal: '2026-09-03',
      kategori: 'Momen Spesial',
      jenis: 'Foto',
      gambar: '/images/pantai2.jpg',
      alt: 'Foto wisuda bersama teman kuliah',
      deskripsi: 'Foto bersama teman-teman kuliah di hari wisuda. Akhirnya semua perjuangan terbayar.',
      favorit: true,
      dibuatPada: new Date(),
    },
    {
      id: 3,
      judul: 'Ulang Tahun Adik',
      tanggal: '2026-09-20',
      kategori: 'Keluarga',
      jenis: 'Video',
      gambar: '/images/pantai3.jpg',
      alt: 'Video singkat pesta ulang tahun adik',
      deskripsi: 'Video singkat saat adik meniup lilin di pesta ulang tahunnya bersama keluarga.',
      favorit: false,
      dibuatPada: new Date(),
    },
  ];

  private idBerikutnya = 4;

  // CREATE
  create(dto: CreateMemoriDto): Memori {
    const judul = dto.judul.trim();

    // Error skenario 1: data duplikat (judul dan tanggal sama) -> 409 Conflict
    if (this.cariDuplikat(judul, dto.tanggal)) {
      throw new ConflictException(
        `Memori "${judul}" pada tanggal ${dto.tanggal} sudah ada`,
      );
    }

    const memoriBaru: Memori = {
      id: this.idBerikutnya++,
      judul,
      tanggal: dto.tanggal,
      kategori: dto.kategori,
      jenis: dto.jenis,
      gambar: dto.gambar ?? '/images/pantai.jpg', // gambar contoh jika tidak dikirim
      alt: dto.alt ?? `Gambar contoh untuk memori ${judul}`,
      deskripsi: dto.deskripsi.trim(),
      favorit: dto.favorit ?? false,
      dibuatPada: new Date(),
    };

    this.daftarMemori.unshift(memoriBaru); // memori terbaru di urutan paling atas
    return memoriBaru;
  }

  // READ (semua), boleh difilter dengan ?kategori=...
  findAll(kategori?: string): Memori[] {
    if (kategori) {
      return this.daftarMemori.filter((m) => m.kategori === kategori);
    }
    return this.daftarMemori;
  }

  // READ (satu)
  findOne(id: number): Memori {
    const memori = this.daftarMemori.find((m) => m.id === id);

    // Error skenario 2: data tidak ditemukan -> 404 Not Found
    if (!memori) {
      throw new NotFoundException(`Memori dengan id ${id} tidak ditemukan`);
    }
    return memori;
  }

  // UPDATE (sebagian field, sesuai method PATCH)
  update(id: number, dto: UpdateMemoriDto): Memori {
    const memori = this.findOne(id); // otomatis 404 jika id tidak ada

    const judulBaru = dto.judul !== undefined ? dto.judul.trim() : memori.judul;
    const tanggalBaru = dto.tanggal !== undefined ? dto.tanggal : memori.tanggal;

    if (this.cariDuplikat(judulBaru, tanggalBaru, id)) {
      throw new ConflictException(
        `Memori "${judulBaru}" pada tanggal ${tanggalBaru} sudah ada`,
      );
    }

    // Hanya field yang dikirim yang diubah
    memori.judul = judulBaru;
    memori.tanggal = tanggalBaru;
    if (dto.kategori !== undefined) memori.kategori = dto.kategori;
    if (dto.jenis !== undefined) memori.jenis = dto.jenis;
    if (dto.gambar !== undefined) memori.gambar = dto.gambar;
    if (dto.alt !== undefined) memori.alt = dto.alt;
    if (dto.deskripsi !== undefined) memori.deskripsi = dto.deskripsi.trim();
    if (dto.favorit !== undefined) memori.favorit = dto.favorit;

    return memori;
  }

  // DELETE
  remove(id: number) {
    const memori = this.findOne(id); // otomatis 404 jika id tidak ada
    this.daftarMemori = this.daftarMemori.filter((m) => m.id !== id);
    return { message: `Memori "${memori.judul}" berhasil dihapus`, data: memori };
  }

  // Cek apakah sudah ada memori dengan judul + tanggal yang sama (abaikan id tertentu saat update)
  private cariDuplikat(judul: string, tanggal: string, kecualiId?: number): boolean {
    return this.daftarMemori.some(
      (m) =>
        m.id !== kecualiId &&
        m.tanggal === tanggal &&
        m.judul.toLowerCase() === judul.toLowerCase(),
    );
  }
}
