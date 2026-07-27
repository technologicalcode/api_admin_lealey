import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movimiento } from './entity/movimiento.entity';
import { MovimientoController } from './movimiento.controller';
import { MovimientoService } from './movimiento.service';

@Module({
  imports: [TypeOrmModule.forFeature([Movimiento])],
  controllers: [MovimientoController],
  providers: [MovimientoService],
  exports: [TypeOrmModule, MovimientoService],
})
export class MovimientoModule {}
