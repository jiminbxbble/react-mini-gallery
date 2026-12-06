import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export interface JwtPayload {
  sub: number;
  email: string;
  nama: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

// Guard untuk memproteksi endpoint privat.
// Memeriksa header "Authorization: Bearer <token>" dan memverifikasi JWT.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.ekstrakTokenDariHeader(request);

    if (!token) {
      throw new UnauthorizedException('Akses ditolak: token Authorization tidak ditemukan.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: process.env.JWT_SECRET || 'mini-gallery-jwt-secret-pekan-11-ganti-di-produksi',
      });
      // Simpan data user dari payload token ke object request agar bisa dipakai di controller
      request.user = payload;
    } catch {
      throw new UnauthorizedException('Akses ditolak: token tidak valid atau sudah kedaluwarsa.');
    }

    return true;
  }

  private ekstrakTokenDariHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) return undefined;

    const [tipe, token] = authHeader.split(' ');
    return tipe === 'Bearer' && token ? token : undefined;
  }
}
