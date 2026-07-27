import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ubigeo } from './entity/ubigeo.entity';
import { UbigeoController } from './ubigeo.controller';
import { UbigeoService } from './ubigeo.service';

@Module({
  imports: [TypeOrmModule.forFeature([Ubigeo])],
  controllers: [UbigeoController],
  providers: [UbigeoService],
  exports: [TypeOrmModule, UbigeoService],
})
export class UbigeoModule {}
