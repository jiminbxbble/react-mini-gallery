import { Module } from '@nestjs/common';
import { MemoriService } from './memori.service';
import { MemoriController } from './memori.controller';

@Module({
  controllers: [MemoriController],
  providers: [MemoriService],
})
export class MemoriModule {}
