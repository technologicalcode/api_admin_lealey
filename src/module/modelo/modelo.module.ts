import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Modelo } from './entity/modelo.entity';
import { ModeloController } from './modelo.controller';
import { ModeloService } from './modelo.service';

@Module({
  imports: [TypeOrmModule.forFeature([Modelo])],
  controllers: [ModeloController],
  providers: [ModeloService],
  exports: [TypeOrmModule, ModeloService],
})
export class ModeloModule {}
