import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ValidationPipe global: semua DTO otomatis divalidasi sesuai aturan class-validator.
  // whitelist: field yang tidak ada di DTO dibuang, transform: ubah tipe data otomatis.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Izinkan frontend React (Vite, port 5173) memanggil API ini dari browser
  app.enableCors({ origin: 'http://localhost:5173' });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
