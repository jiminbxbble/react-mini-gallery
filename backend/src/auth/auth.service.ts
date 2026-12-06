import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { JwtPayload } from './jwt-auth.guard';

const BCRYPT_SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // POST /auth/register : daftar akun baru dengan password di-hash menggunakan bcrypt
  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const nama = dto.nama.trim();

    const sudahAda = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar. Silakan gunakan email lain atau login.');
    }

    // Hash password dengan bcrypt (salt rounds = 10) sebelum disimpan ke PostgreSQL
    const hashedPassword = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

    const userBaru = await this.prisma.user.create({
      data: {
        nama,
        email,
        password: hashedPassword,
      },
      // Jangan pernah mengembalikan field password di response API
      select: {
        id: true,
        nama: true,
        email: true,
        dibuatPada: true,
      },
    });

    return {
      message: 'Registrasi berhasil. Silakan login untuk mendapatkan token.',
      user: userBaru,
    };
  }

  // POST /auth/login : verifikasi password bcrypt dan terbitkan JWT accessToken
  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    // Bandingkan password input dengan hash bcrypt yang tersimpan di database
    const passwordCocok = await bcrypt.compare(dto.password, user.password);
    if (!passwordCocok) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      nama: user.nama,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
      },
    };
  }

  // GET /auth/me : ambil profil user yang sedang login dari payload JWT
  async profil(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nama: true,
        email: true,
        dibuatPada: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan.');
    }

    return user;
  }
}
