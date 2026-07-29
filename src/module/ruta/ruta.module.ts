import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ruta } from './entity/ruta.entity';
import { RutaController } from './ruta.controller';
import { RutaService } from './ruta.service';

@Module({
  imports: [TypeOrmModule.forFeature([Ruta])],
  controllers: [RutaController],
  providers: [RutaService],
  exports: [TypeOrmModule, RutaService],
})
export class RutaModule {}
