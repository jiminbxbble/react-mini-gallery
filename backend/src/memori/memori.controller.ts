import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MemoriService } from './memori.service';
import { CreateMemoriDto } from './dto/create-memori.dto';
import { UpdateMemoriDto } from './dto/update-memori.dto';

// Semua endpoint /memori sekarang diproteksi dengan JwtAuthGuard.
// Request tanpa header "Authorization: Bearer <token>" yang valid akan ditolak (401).
@UseGuards(JwtAuthGuard)
@Controller('memori') // semua endpoint diawali /memori
export class MemoriController {
  // Dependency Injection: Nest yang membuatkan MemoriService, kita tidak memakai "new"
  constructor(private readonly memoriService: MemoriService) {}

  @Post() // POST /memori
  create(@Body() createMemoriDto: CreateMemoriDto) {
    return this.memoriService.create(createMemoriDto);
  }

  @Get() // GET /memori atau GET /memori?kategori=Liburan
  findAll(@Query('kategori') kategori?: string) {
    return this.memoriService.findAll(kategori);
  }

  // (Pekan 10, opsional) GET /memori/statistik
  // Harus ditulis SEBELUM ':id', kalau tidak kata "statistik" akan dibaca sebagai id.
  @Get('statistik')
  statistik() {
    return this.memoriService.statistik();
  }

  @Get(':id') // GET /memori/1
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.memoriService.findOne(id);
  }

  @Patch(':id') // PATCH /memori/1
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMemoriDto: UpdateMemoriDto) {
    return this.memoriService.update(id, updateMemoriDto);
  }

  @Delete(':id') // DELETE /memori/1
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.memoriService.remove(id);
  }
}
