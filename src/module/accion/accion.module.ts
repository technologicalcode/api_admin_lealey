import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Accion } from './entity/accion.entity';
import { AccionController } from './accion.controller';
import { AccionService } from './accion.service';

@Module({
  imports: [TypeOrmModule.forFeature([Accion])],
  controllers: [AccionController],
  providers: [AccionService],
  exports: [TypeOrmModule, AccionService],
})
export class AccionModule {}
