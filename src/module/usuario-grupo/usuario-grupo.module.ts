import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioGrupo } from './entity/usuario-grupo.entity';
import { UsuarioGrupoController } from './usuario-grupo.controller';
import { UsuarioGrupoService } from './usuario-grupo.service';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioGrupo])],
  controllers: [UsuarioGrupoController],
  providers: [UsuarioGrupoService],
  exports: [TypeOrmModule, UsuarioGrupoService],
})
export class UsuarioGrupoModule {}
