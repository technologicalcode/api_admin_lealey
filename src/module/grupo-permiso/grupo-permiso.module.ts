import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GrupoPermiso } from './entity/grupo-permiso.entity';
import { GrupoPermisoController } from './grupo-permiso.controller';
import { GrupoPermisoService } from './grupo-permiso.service';

@Module({
  imports: [TypeOrmModule.forFeature([GrupoPermiso])],
  controllers: [GrupoPermisoController],
  providers: [GrupoPermisoService],
  exports: [TypeOrmModule, GrupoPermisoService],
})
export class GrupoPermisoModule {}
