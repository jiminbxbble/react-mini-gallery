import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Keamanan dasar 1: Helmet menambahkan HTTP security headers secara otomatis
  // (X-Content-Type-Options, X-Frame-Options, Content-Security-Policy, dll.)
  app.use(helmet());

  // ValidationPipe global: semua DTO otomatis divalidasi sesuai aturan class-validator.
  // whitelist: field yang tidak ada di DTO dibuang, transform: ubah tipe data otomatis.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Izinkan frontend React (Vite, port 5173) memanggil API ini dari browser
  // termasuk mengirim header Authorization untuk JWT Bearer token.
  app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
