import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estampado } from './entity/estampado.entity';
import { EstampadoController } from './estampado.controller';
import { EstampadoService } from './estampado.service';

@Module({
  imports: [TypeOrmModule.forFeature([Estampado])],
  controllers: [EstampadoController],
  providers: [EstampadoService],
  exports: [TypeOrmModule, EstampadoService],
})
export class EstampadoModule {}
