import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Distrito } from './entity/distrito.entity';
import { DistritoController } from './distrito.controller';
import { DistritoService } from './distrito.service';

@Module({
  imports: [TypeOrmModule.forFeature([Distrito])],
  controllers: [DistritoController],
  providers: [DistritoService],
  exports: [TypeOrmModule, DistritoService],
})
export class DistritoModule {}
