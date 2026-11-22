import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// PrismaService = PrismaClient yang dikelola Nest sebagai provider
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  // Sambungkan ke database saat aplikasi mulai
  async onModuleInit() {
    await this.$connect();
  }

  // Putuskan koneksi saat aplikasi berhenti
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
