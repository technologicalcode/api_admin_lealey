import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vista } from './entity/vista.entity';
import { VistaController } from './vista.controller';
import { VistaService } from './vista.service';

@Module({
  imports: [TypeOrmModule.forFeature([Vista])],
  controllers: [VistaController],
  providers: [VistaService],
  exports: [TypeOrmModule, VistaService],
})
export class VistaModule {}
