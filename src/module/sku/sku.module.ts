import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estampado } from '../estampado/entity/estampado.entity';
import { Modelo } from '../modelo/entity/modelo.entity';
import { Talla } from '../talla/entity/talla.entity';
import { Tela } from '../tela/entity/tela.entity';
import { Sku } from './entity/sku.entity';
import { SkuController } from './sku.controller';
import { SkuService } from './sku.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sku, Modelo, Talla, Tela, Estampado]),
  ],
  controllers: [SkuController],
  providers: [SkuService],
  exports: [TypeOrmModule, SkuService],
})
export class SkuModule {}
