import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tela } from './entity/tela.entity';
import { TelaController } from './tela.controller';
import { TelaService } from './tela.service';

@Module({
  imports: [TypeOrmModule.forFeature([Tela])],
  controllers: [TelaController],
  providers: [TelaService],
  exports: [TypeOrmModule, TelaService],
})
export class TelaModule {}
