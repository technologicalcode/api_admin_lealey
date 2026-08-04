import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sku } from '../sku/entity/sku.entity';
import { Usuario } from '../usuario/entity/usuario.entity';
import { Movimiento } from './entity/movimiento.entity';
import { MovimientoController } from './movimiento.controller';
import { MovimientoService } from './movimiento.service';

@Module({
  imports: [TypeOrmModule.forFeature([Movimiento, Sku, Usuario])],
  controllers: [MovimientoController],
  providers: [MovimientoService],
  exports: [TypeOrmModule, MovimientoService],
})
export class MovimientoModule {}
