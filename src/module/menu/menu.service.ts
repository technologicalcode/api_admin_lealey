import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Accion } from '../accion/entity/accion.entity';
import { GrupoPermiso } from '../grupo-permiso/entity/grupo-permiso.entity';
import { UsuarioGrupo } from '../usuario-grupo/entity/usuario-grupo.entity';
import { Menu } from './entity/menu.entity';
import { MenuRutaNode } from './interfaces/menu-ruta-node.interface';
import { PermisoItem } from './interfaces/permiso-item.interface';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(UsuarioGrupo)
    private readonly usuarioGrupoRepository: Repository<UsuarioGrupo>,
    @InjectRepository(GrupoPermiso)
    private readonly grupoPermisoRepository: Repository<GrupoPermiso>,
    @InjectRepository(Accion)
    private readonly accionRepository: Repository<Accion>,
  ) {}

  private async getGrupoIds(idusuario: number): Promise<number[]> {
    const usuarioGrupos = await this.usuarioGrupoRepository.find({
      where: { idusuario },
    });
    return usuarioGrupos.map((ug) => ug.idgrupo);
  }

  async getPermisosForUsuario(idusuario: number): Promise<PermisoItem[]> {
    const grupoIds = await this.getGrupoIds(idusuario);
    if (grupoIds.length === 0) {
      return [];
    }

    const permisos = await this.grupoPermisoRepository.find({
      where: { idgrupo: In(grupoIds) },
      relations: { vista: true, accion: true },
    });

    const unique = new Map<string, PermisoItem>();
    for (const permiso of permisos) {
      const item: PermisoItem = {
        codigo_vista: permiso.vista.codigo,
        codigo_accion: permiso.accion.codigo,
      };
      unique.set(`${item.codigo_vista}:${item.codigo_accion}`, item);
    }

    return [...unique.values()].sort((a, b) =>
      `${a.codigo_vista}.${a.codigo_accion}`.localeCompare(
        `${b.codigo_vista}.${b.codigo_accion}`,
      ),
    );
  }

  async getMenuForUsuario(idusuario: number): Promise<MenuRutaNode[]> {
    const grupoIds = await this.getGrupoIds(idusuario);
    if (grupoIds.length === 0) {
      return [];
    }

    const accionVer = await this.accionRepository.findOneBy({ codigo: 'ver' });
    if (!accionVer) {
      return [];
    }

    const permisos = await this.grupoPermisoRepository.find({
      where: {
        idgrupo: In(grupoIds),
        idaccion: accionVer.idaccion,
      },
    });

    const vistasPermitidas = new Set(permisos.map((p) => p.idvista));
    if (vistasPermitidas.size === 0) {
      return [];
    }

    const menus = await this.menuRepository.find({
      where: { activo: true },
      relations: { vista: { ruta: true } },
      order: { orden: 'ASC' },
    });

    const permitidos = new Set<number>();

    for (const menu of menus) {
      if (menu.idvista != null && vistasPermitidas.has(menu.idvista)) {
        permitidos.add(menu.idmenu);
      }
    }

    const byId = new Map(menus.map((m) => [m.idmenu, m]));
    for (const idmenu of [...permitidos]) {
      let actual = byId.get(idmenu);
      while (actual?.idpadre != null) {
        permitidos.add(actual.idpadre);
        actual = byId.get(actual.idpadre);
      }
    }

    const build = (idpadre: number | null): MenuRutaNode[] =>
      menus
        .filter(
          (m) =>
            (idpadre == null ? m.idpadre == null : m.idpadre === idpadre) &&
            permitidos.has(m.idmenu),
        )
        .sort((a, b) => a.orden - b.orden)
        .map((m) => ({
          idmenu: m.idmenu,
          titulo: m.titulo,
          path: m.vista?.ruta?.path ?? null,
          icono: m.icono ?? null,
          orden: m.orden,
          codigo_vista: m.vista?.codigo ?? null,
          children: build(m.idmenu),
        }));

    return build(null);
  }
}
