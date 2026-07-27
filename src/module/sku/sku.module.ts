import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sku } from './entity/sku.entity';
import { SkuController } from './sku.controller';
import { SkuService } from './sku.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sku])],
  controllers: [SkuController],
  providers: [SkuService],
  exports: [TypeOrmModule, SkuService],
})
export class SkuModule {}
