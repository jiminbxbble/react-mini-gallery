import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MemoriModule } from './memori/memori.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    // Keamanan dasar 2: Rate limiting global (maks 60 request / 60 detik).
    // Endpoint sensitif seperti /auth/login dibatasi lebih ketat (5 req / 60 detik) via @Throttle.
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    PrismaModule,
    AuthModule,
    MemoriModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Aktifkan ThrottlerGuard secara global agar rate limiting berlaku otomatis
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
