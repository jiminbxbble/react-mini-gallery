import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Memori as MemoriDb } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMemoriDto } from './dto/create-memori.dto';
import { UpdateMemoriDto } from './dto/update-memori.dto';
import { Memori } from './entities/memori.entity';

@Injectable()
export class MemoriService {
  // Dependency Injection: PrismaService menggantikan array di memori yang dipakai sejak Pekan 9
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateMemoriDto): Promise<Memori> {
    const judul = dto.judul.trim();

    // Error skenario 1: data duplikat (judul dan tanggal sama) -> 409 Conflict
    if (await this.cariDuplikat(judul, dto.tanggal)) {
      throw new ConflictException(`Memori "${judul}" pada tanggal ${dto.tanggal} sudah ada`);
    }

    const memoriBaru = await this.prisma.memori.create({
      data: {
        judul,
        tanggal: new Date(dto.tanggal),
        kategori: dto.kategori,
        jenis: dto.jenis,
        gambar: dto.gambar ?? '/images/pantai.jpg', // gambar contoh jika tidak dikirim
        alt: dto.alt ?? `Gambar contoh untuk memori ${judul}`,
        deskripsi: dto.deskripsi.trim(),
        favorit: dto.favorit ?? false,
      },
    });
    return this.keBentukApi(memoriBaru);
  }

  // READ (semua), boleh difilter dengan ?kategori=... (where)
  async findAll(kategori?: string): Promise<Memori[]> {
    const daftar = await this.prisma.memori.findMany({
      where: kategori ? { kategori } : undefined,
      orderBy: { id: 'desc' }, // memori terbaru di urutan paling atas
    });
    return daftar.map((m) => this.keBentukApi(m));
  }

  // READ (satu)
  async findOne(id: number): Promise<Memori> {
    return this.keBentukApi(await this.ambilAtauGagal(id));
  }

  // UPDATE (sebagian field, sesuai method PATCH)
  async update(id: number, dto: UpdateMemoriDto): Promise<Memori> {
    const lama = await this.ambilAtauGagal(id); // otomatis 404 jika id tidak ada

    const judulBaru = dto.judul !== undefined ? dto.judul.trim() : lama.judul;
    const tanggalBaru =
      dto.tanggal !== undefined ? dto.tanggal : lama.tanggal.toISOString().slice(0, 10);

    if (await this.cariDuplikat(judulBaru, tanggalBaru, id)) {
      throw new ConflictException(`Memori "${judulBaru}" pada tanggal ${tanggalBaru} sudah ada`);
    }

    // Field yang bernilai undefined diabaikan oleh Prisma, jadi hanya field yang dikirim yang berubah
    const diperbarui = await this.prisma.memori.update({
      where: { id },
      data: {
        judul: judulBaru,
        tanggal: new Date(tanggalBaru),
        kategori: dto.kategori,
        jenis: dto.jenis,
        gambar: dto.gambar,
        alt: dto.alt,
        deskripsi: dto.deskripsi?.trim(),
        favorit: dto.favorit,
      },
    });
    return this.keBentukApi(diperbarui);
  }

  // DELETE
  async remove(id: number) {
    const memori = await this.ambilAtauGagal(id); // otomatis 404 jika id tidak ada
    await this.prisma.memori.delete({ where: { id } });
    return { message: `Memori "${memori.judul}" berhasil dihapus`, data: this.keBentukApi(memori) };
  }

  // (Opsional) Query lanjutan: statistik sederhana dengan count dan groupBy
  async statistik() {
    const [total, favorit, perKategori, perJenis] = await Promise.all([
      this.prisma.memori.count(),
      this.prisma.memori.count({ where: { favorit: true } }),
      this.prisma.memori.groupBy({ by: ['kategori'], _count: { _all: true } }),
      this.prisma.memori.groupBy({ by: ['jenis'], _count: { _all: true } }),
    ]);

    return {
      total,
      favorit,
      perKategori: perKategori.map((k) => ({ kategori: k.kategori, jumlah: k._count._all })),
      perJenis: perJenis.map((j) => ({ jenis: j.jenis, jumlah: j._count._all })),
    };
  }

  // Ambil satu data dari database, atau lempar 404 jika tidak ada
  private async ambilAtauGagal(id: number): Promise<MemoriDb> {
    const memori = await this.prisma.memori.findUnique({ where: { id } });

    // Error skenario 2: data tidak ditemukan -> 404 Not Found
    if (!memori) {
      throw new NotFoundException(`Memori dengan id ${id} tidak ditemukan`);
    }
    return memori;
  }

  // Cek apakah sudah ada memori dengan judul (tanpa membedakan huruf besar/kecil) + tanggal yang sama
  private async cariDuplikat(judul: string, tanggal: string, kecualiId?: number): Promise<boolean> {
    const ada = await this.prisma.memori.findFirst({
      where: {
        judul: { equals: judul, mode: 'insensitive' },
        tanggal: new Date(tanggal),
        NOT: kecualiId !== undefined ? { id: kecualiId } : undefined,
      },
      select: { id: true },
    });
    return ada !== null;
  }

  // Database menyimpan tanggal sebagai DateTime; API tetap mengirim "YYYY-MM-DD" seperti Pekan 9
  // sehingga frontend tidak perlu diubah.
  private keBentukApi(m: MemoriDb): Memori {
    return { ...m, tanggal: m.tanggal.toISOString().slice(0, 10) };
  }
}
