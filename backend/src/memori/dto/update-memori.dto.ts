import { PartialType } from '@nestjs/mapped-types';
import { CreateMemoriDto } from './create-memori.dto';

// Semua field dari CreateMemoriDto menjadi opsional, aturan validasinya tetap ikut berlaku
export class UpdateMemoriDto extends PartialType(CreateMemoriDto) {}
