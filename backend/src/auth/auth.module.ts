import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Module({
  imports: [
    // global: true agar JwtService bisa dipakai langsung di JwtAuthGuard dari module mana pun
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'mini-gallery-jwt-secret-pekan-11-ganti-di-produksi',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN || '1h') as '1h',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [JwtAuthGuard],
})
export class AuthModule {}
