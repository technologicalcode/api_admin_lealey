import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ubigeo } from '../ubigeo/entity/ubigeo.entity';
import { ClienteController } from './cliente.controller';
import { ClienteService } from './cliente.service';
import { Cliente } from './entity/cliente.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cliente, Ubigeo])],
  controllers: [ClienteController],
  providers: [ClienteService],
  exports: [TypeOrmModule, ClienteService],
})
export class ClienteModule {}
