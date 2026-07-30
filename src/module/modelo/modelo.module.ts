import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Categoria } from '../categoria/entity/categoria.entity';
import { Modelo } from './entity/modelo.entity';
import { ModeloController } from './modelo.controller';
import { ModeloService } from './modelo.service';

@Module({
  imports: [TypeOrmModule.forFeature([Modelo, Categoria])],
  controllers: [ModeloController],
  providers: [ModeloService],
  exports: [TypeOrmModule, ModeloService],
})
export class ModeloModule {}
