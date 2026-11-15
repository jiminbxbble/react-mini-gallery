import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MemoriModule } from './memori/memori.module';

@Module({
  imports: [MemoriModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
