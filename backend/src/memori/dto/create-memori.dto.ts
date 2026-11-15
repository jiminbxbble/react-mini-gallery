import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export const KATEGORI_MEMORI = ['Liburan', 'Keluarga', 'Momen Spesial', 'Lainnya'];
export const JENIS_MEMORI = ['Foto', 'Video'];

// DTO untuk membuat memori baru. Aturan validasi dipasang dengan decorator class-validator.
export class CreateMemoriDto {
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul tidak boleh kosong' })
  @MinLength(3, { message: 'Judul minimal 3 karakter' })
  @MaxLength(100, { message: 'Judul maksimal 100 karakter' })
  judul: string;

  @IsDateString({}, { message: 'Tanggal harus berformat YYYY-MM-DD, contoh 2026-08-12' })
  tanggal: string;

  @IsIn(KATEGORI_MEMORI, {
    message: `Kategori harus salah satu dari: ${KATEGORI_MEMORI.join(', ')}`,
  })
  kategori: string;

  @IsIn(JENIS_MEMORI, { message: `Jenis harus salah satu dari: ${JENIS_MEMORI.join(', ')}` })
  jenis: string;

  @IsString({ message: 'Deskripsi harus berupa teks' })
  @IsNotEmpty({ message: 'Deskripsi tidak boleh kosong' })
  @MaxLength(500, { message: 'Deskripsi maksimal 500 karakter' })
  deskripsi: string;

  // Field opsional: boleh tidak dikirim
  @IsOptional()
  @IsString({ message: 'Gambar harus berupa teks' })
  gambar?: string;

  @IsOptional()
  @IsString({ message: 'Alt harus berupa teks' })
  alt?: string;

  @IsOptional()
  @IsBoolean({ message: 'Favorit harus true atau false' })
  favorit?: boolean;
}
