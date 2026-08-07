import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cliente } from '../cliente/entity/cliente.entity';
import { DetalleVenta } from '../detalle-venta/entity/detalle-venta.entity';
import { Empresa } from '../empresa/entity/empresa.entity';
import { Modelo } from '../modelo/entity/modelo.entity';
import { Sku } from '../sku/entity/sku.entity';
import { Usuario } from '../usuario/entity/usuario.entity';
import { Venta } from './entity/venta.entity';
import { VentaController } from './venta.controller';
import { VentaService } from './venta.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Venta,
      DetalleVenta,
      Sku,
      Modelo,
      Cliente,
      Empresa,
      Usuario,
    ]),
  ],
  controllers: [VentaController],
  providers: [VentaService],
  exports: [TypeOrmModule, VentaService],
})
export class VentaModule {}
