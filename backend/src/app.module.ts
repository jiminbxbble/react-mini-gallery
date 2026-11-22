import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MemoriModule } from './memori/memori.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, MemoriModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
