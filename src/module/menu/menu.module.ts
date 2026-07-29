import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Accion } from '../accion/entity/accion.entity';
import { GrupoPermiso } from '../grupo-permiso/entity/grupo-permiso.entity';
import { UsuarioGrupo } from '../usuario-grupo/entity/usuario-grupo.entity';
import { Menu } from './entity/menu.entity';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Menu, UsuarioGrupo, GrupoPermiso, Accion]),
  ],
  controllers: [MenuController],
  providers: [MenuService],
  exports: [TypeOrmModule, MenuService],
})
export class MenuModule {}
