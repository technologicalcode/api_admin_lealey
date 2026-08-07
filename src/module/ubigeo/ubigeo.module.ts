import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Departamento } from '../departamento/entity/departamento.entity';
import { Ubigeo } from './entity/ubigeo.entity';
import { UbigeoController } from './ubigeo.controller';
import { UbigeoService } from './ubigeo.service';

@Module({
  imports: [TypeOrmModule.forFeature([Ubigeo, Departamento])],
  controllers: [UbigeoController],
  providers: [UbigeoService],
  exports: [TypeOrmModule, UbigeoService],
})
export class UbigeoModule {}
