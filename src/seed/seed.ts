import { NestFactory } from '@nestjs/core';
import { DataSource, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../app.module';
import { Accion } from '../module/accion/entity/accion.entity';
import { Grupo } from '../module/grupo/entity/grupo.entity';
import { GrupoPermiso } from '../module/grupo-permiso/entity/grupo-permiso.entity';
import { Menu } from '../module/menu/entity/menu.entity';
import { Ruta } from '../module/ruta/entity/ruta.entity';
import { Usuario } from '../module/usuario/entity/usuario.entity';
import { UsuarioGrupo } from '../module/usuario-grupo/entity/usuario-grupo.entity';
import { Vista } from '../module/vista/entity/vista.entity';

const ACCIONES = [
  { codigo: 'ver', nombre: 'Ver' },
  { codigo: 'crear', nombre: 'Crear' },
  { codigo: 'editar', nombre: 'Editar' },
  { codigo: 'eliminar', nombre: 'Eliminar' },
  { codigo: 'exportar', nombre: 'Exportar' },
] as const;

/** Rutas jerárquicas: padres (módulo) + hijos (pantallas) */
const RUTAS = [
  { path: '/venta', nombre: 'Venta' },
  { path: '/venta/nueva-venta', nombre: 'Nueva venta' },
  { path: '/venta/listado', nombre: 'Listado de ventas' },
  { path: '/venta/clientes', nombre: 'Clientes' },
  { path: '/almacen', nombre: 'Almacén' },
  { path: '/almacen/ingreso', nombre: 'Ingreso' },
  { path: '/almacen/sku', nombre: 'SKUs' },
  { path: '/almacen/categorias', nombre: 'Categorías' },
  { path: '/almacen/estampados', nombre: 'Estampados' },
  { path: '/almacen/modelos', nombre: 'Modelos' },
  { path: '/almacen/movimientos', nombre: 'Movimientos' },
  { path: '/almacen/tallas', nombre: 'Tallas' },
  { path: '/almacen/telas', nombre: 'Telas' },
  { path: '/admin', nombre: 'Administración' },
  { path: '/admin/usuarios', nombre: 'Usuarios' },
  { path: '/admin/grupos', nombre: 'Grupos' },
] as const;

const VISTAS = [
  { codigo: 'venta.modulo', nombre: 'Módulo venta', path: '/venta' },
  { codigo: 'venta.nueva', nombre: 'Nueva venta', path: '/venta/nueva-venta' },
  { codigo: 'venta.listado', nombre: 'Listado de ventas', path: '/venta/listado' },
  { codigo: 'venta.clientes', nombre: 'Clientes', path: '/venta/clientes' },
  { codigo: 'almacen.modulo', nombre: 'Módulo almacén', path: '/almacen' },
  { codigo: 'almacen.ingreso', nombre: 'Ingreso de almacén', path: '/almacen/ingreso' },
  { codigo: 'almacen.sku', nombre: 'SKUs', path: '/almacen/sku' },
  { codigo: 'almacen.categorias', nombre: 'Categorías', path: '/almacen/categorias' },
  { codigo: 'almacen.estampados', nombre: 'Estampados', path: '/almacen/estampados' },
  { codigo: 'almacen.modelos', nombre: 'Modelos', path: '/almacen/modelos' },
  { codigo: 'almacen.movimientos', nombre: 'Movimientos', path: '/almacen/movimientos' },
  { codigo: 'almacen.tallas', nombre: 'Tallas', path: '/almacen/tallas' },
  { codigo: 'almacen.telas', nombre: 'Telas', path: '/almacen/telas' },
  { codigo: 'admin.modulo', nombre: 'Módulo administración', path: '/admin' },
  { codigo: 'admin.usuarios', nombre: 'Usuarios', path: '/admin/usuarios' },
  { codigo: 'admin.grupos', nombre: 'Grupos', path: '/admin/grupos' },
] as const;

const VISTAS_VENTA = [
  'venta.modulo',
  'venta.nueva',
  'venta.listado',
  'venta.clientes',
] as const;

const VISTAS_ALMACEN = [
  'almacen.modulo',
  'almacen.sku',
  'almacen.categorias',
  'almacen.estampados',
  'almacen.modelos',
  'almacen.movimientos',
  'almacen.tallas',
  'almacen.telas',
] as const;

/** Vistas registradas pero sin permisos por ahora (no aparecen en menú) */
const VISTAS_SIN_ACCESO = ['almacen.ingreso'] as const;

type AccionCodigo = (typeof ACCIONES)[number]['codigo'];

async function clearSysTables(dataSource: DataSource) {
  await dataSource.query(`
    TRUNCATE TABLE
      sys_grupo_permiso,
      sys_usuario_grupo,
      sys_menu,
      sys_vista,
      sys_ruta,
      sys_accion,
      sys_grupo,
      sys_usuario
    RESTART IDENTITY CASCADE
  `);
}

async function seedAcciones(dataSource: DataSource) {
  const repo = dataSource.getRepository(Accion);
  return repo.save(ACCIONES.map((a) => repo.create(a)));
}

async function seedRutas(dataSource: DataSource) {
  const repo = dataSource.getRepository(Ruta);
  return repo.save(RUTAS.map((r) => repo.create({ ...r, activo: true })));
}

async function seedVistas(dataSource: DataSource, rutas: Ruta[]) {
  const repo = dataSource.getRepository(Vista);
  const rutaByPath = new Map(rutas.map((r) => [r.path, r]));

  return repo.save(
    VISTAS.map((v) => {
      const ruta = rutaByPath.get(v.path);
      return repo.create({
        codigo: v.codigo,
        nombre: v.nombre,
        idruta: ruta?.idruta ?? null,
        activo: true,
      });
    }),
  );
}

async function seedGrupos(dataSource: DataSource) {
  const repo = dataSource.getRepository(Grupo);
  return repo.save([
    repo.create({
      nombre: 'Administrador',
      descripcion: 'Acceso total al sistema',
      activo: true,
    }),
    repo.create({
      nombre: 'Vendedor',
      descripcion: 'Módulo venta; sin almacén ni admin',
      activo: true,
    }),
    repo.create({
      nombre: 'Almacén',
      descripcion: 'Módulo almacén; sin venta ni admin',
      activo: true,
    }),
  ]);
}

async function seedUsuarios(dataSource: DataSource) {
  const repo = dataSource.getRepository(Usuario);
  const passwordHash = {
    admin: await bcrypt.hash('admin123', 10),
    vendedor: await bcrypt.hash('vendedor123', 10),
    almacen: await bcrypt.hash('almacen123', 10),
  };

  return repo.save([
    repo.create({
      username: 'admin',
      email: 'admin@lealey.local',
      password: passwordHash.admin,
      nombre: 'Admin',
      apellido: 'Sistema',
      activo: true,
    }),
    repo.create({
      username: 'vendedor',
      email: 'vendedor@lealey.local',
      password: passwordHash.vendedor,
      nombre: 'Ana',
      apellido: 'Vendedora',
      activo: true,
    }),
    repo.create({
      username: 'almacen',
      email: 'almacen@lealey.local',
      password: passwordHash.almacen,
      nombre: 'Luis',
      apellido: 'Almacenero',
      activo: true,
    }),
  ]);
}

async function seedUsuarioGrupos(
  dataSource: DataSource,
  usuarios: Usuario[],
  grupos: Grupo[],
) {
  const repo = dataSource.getRepository(UsuarioGrupo);
  const byUsername = new Map(usuarios.map((u) => [u.username, u]));
  const byNombre = new Map(grupos.map((g) => [g.nombre, g]));

  const pairs: Array<[string, string]> = [
    ['admin', 'Administrador'],
    ['vendedor', 'Vendedor'],
    ['almacen', 'Almacén'],
  ];

  return repo.save(
    pairs.map(([username, grupoNombre]) => {
      const usuario = byUsername.get(username)!;
      const grupo = byNombre.get(grupoNombre)!;
      return repo.create({
        idusuario: usuario.idusuario,
        idgrupo: grupo.idgrupo,
      });
    }),
  );
}

function permisosForGrupo(
  grupoNombre: string,
  vistas: Vista[],
  acciones: Accion[],
): Array<{ idvista: number; idaccion: number }> {
  const accionByCodigo = new Map(acciones.map((a) => [a.codigo, a]));
  const vistaByCodigo = new Map(vistas.map((v) => [v.codigo, v]));

  const allAcciones = ACCIONES.map((a) => a.codigo);
  const soloVer: AccionCodigo[] = ['ver'];
  const crud: AccionCodigo[] = ['ver', 'crear', 'editar', 'eliminar'];
  const ventasOps: AccionCodigo[] = ['ver', 'crear', 'editar', 'exportar'];

  const matrix: Record<string, AccionCodigo[]> = {};

  if (grupoNombre === 'Administrador') {
    for (const v of VISTAS) {
      if ((VISTAS_SIN_ACCESO as readonly string[]).includes(v.codigo)) {
        continue;
      }
      matrix[v.codigo] = [...allAcciones];
    }
  }

  if (grupoNombre === 'Vendedor') {
    for (const codigo of VISTAS_VENTA) {
      matrix[codigo] = codigo === 'venta.modulo' ? [...soloVer] : [...ventasOps];
    }
  }

  if (grupoNombre === 'Almacén') {
    for (const codigo of VISTAS_ALMACEN) {
      matrix[codigo] = codigo === 'almacen.modulo' ? [...soloVer] : [...crud];
    }
  }

  const result: Array<{ idvista: number; idaccion: number }> = [];

  for (const [vistaCodigo, accionCodigos] of Object.entries(matrix)) {
    const vista = vistaByCodigo.get(vistaCodigo);
    if (!vista) continue;

    for (const codigoAccion of accionCodigos) {
      const accion = accionByCodigo.get(codigoAccion);
      if (!accion) continue;
      result.push({ idvista: vista.idvista, idaccion: accion.idaccion });
    }
  }

  return result;
}

async function seedGrupoPermisos(
  dataSource: DataSource,
  grupos: Grupo[],
  vistas: Vista[],
  acciones: Accion[],
) {
  const repo = dataSource.getRepository(GrupoPermiso);
  const rows: GrupoPermiso[] = [];

  for (const grupo of grupos) {
    for (const p of permisosForGrupo(grupo.nombre, vistas, acciones)) {
      rows.push(
        repo.create({
          idgrupo: grupo.idgrupo,
          idvista: p.idvista,
          idaccion: p.idaccion,
        }),
      );
    }
  }

  return repo.save(rows);
}

async function seedMenu(dataSource: DataSource, vistas: Vista[]) {
  const repo = dataSource.getRepository(Menu);
  const vistaByCodigo = new Map(vistas.map((v) => [v.codigo, v]));

  const menuVenta = await repo.save(
    repo.create({
      idpadre: null,
      idvista: vistaByCodigo.get('venta.modulo')!.idvista,
      titulo: 'Venta',
      icono: 'shopping-cart',
      orden: 1,
      activo: true,
    }),
  );

  const menuAlmacen = await repo.save(
    repo.create({
      idpadre: null,
      idvista: vistaByCodigo.get('almacen.modulo')!.idvista,
      titulo: 'Almacén',
      icono: 'warehouse',
      orden: 2,
      activo: true,
    }),
  );

  const menuAdmin = await repo.save(
    repo.create({
      idpadre: null,
      idvista: vistaByCodigo.get('admin.modulo')!.idvista,
      titulo: 'Administración',
      icono: 'user',
      orden: 3,
      activo: true,
    }),
  );

  await repo.save([
    repo.create({
      idpadre: menuVenta.idmenu,
      idvista: vistaByCodigo.get('venta.nueva')!.idvista,
      titulo: 'Nueva venta',
      icono: 'plus',
      orden: 1,
      activo: true,
    }),
    repo.create({
      idpadre: menuVenta.idmenu,
      idvista: vistaByCodigo.get('venta.listado')!.idvista,
      titulo: 'Listado',
      icono: 'list',
      orden: 2,
      activo: true,
    }),
    repo.create({
      idpadre: menuVenta.idmenu,
      idvista: vistaByCodigo.get('venta.clientes')!.idvista,
      titulo: 'Clientes',
      icono: 'users',
      orden: 3,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.ingreso')!.idvista,
      titulo: 'Ingreso',
      icono: 'package-plus',
      orden: 1,
      activo: false,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.sku')!.idvista,
      titulo: 'SKUs',
      icono: 'barcode',
      orden: 2,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.categorias')!.idvista,
      titulo: 'Categorías',
      icono: 'tag',
      orden: 3,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.modelos')!.idvista,
      titulo: 'Modelos',
      icono: 'shirt',
      orden: 4,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.estampados')!.idvista,
      titulo: 'Estampados',
      icono: 'image',
      orden: 5,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.movimientos')!.idvista,
      titulo: 'Movimientos',
      icono: 'arrows',
      orden: 6,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.tallas')!.idvista,
      titulo: 'Tallas',
      icono: 'ruler',
      orden: 7,
      activo: true,
    }),
    repo.create({
      idpadre: menuAlmacen.idmenu,
      idvista: vistaByCodigo.get('almacen.telas')!.idvista,
      titulo: 'Telas',
      icono: 'layers',
      orden: 8,
      activo: true,
    }),
    repo.create({
      idpadre: menuAdmin.idmenu,
      idvista: vistaByCodigo.get('admin.usuarios')!.idvista,
      titulo: 'Usuarios',
      icono: 'user',
      orden: 1,
      activo: true,
    }),
    repo.create({
      idpadre: menuAdmin.idmenu,
      idvista: vistaByCodigo.get('admin.grupos')!.idvista,
      titulo: 'Grupos',
      icono: 'users-cog',
      orden: 2,
      activo: true,
    }),
  ]);
}

async function printResumen(dataSource: DataSource) {
  const usuarios = await dataSource.getRepository(Usuario).find({
    relations: { usuarioGrupos: { grupo: true } },
  });

  const accionVer = await dataSource.getRepository(Accion).findOneBy({
    codigo: 'ver',
  });

  console.log('\n=== Seed completado ===\n');
  console.log('Usuarios de prueba (password hasheada con bcrypt):');
  console.log('  admin    / admin123     → Administrador (todo)');
  console.log('  vendedor / vendedor123  → Venta (nueva-venta, listado, clientes)');
  console.log('  almacen  / almacen123   → Almacén (sku, categorias, modelos, estampados, movimientos, tallas, telas)\n');
  console.log('Nota: /almacen/ingreso existe en BD pero sin permisos (oculto en menú).\n');

  if (!accionVer) return;

  const menus = await dataSource.getRepository(Menu).find({
    relations: { vista: { ruta: true } },
    order: { orden: 'ASC' },
  });

  for (const usuario of usuarios) {
    const grupoIds = usuario.usuarioGrupos.map((ug) => ug.idgrupo);
    const grupos = usuario.usuarioGrupos.map((ug) => ug.grupo.nombre).join(', ');

    const permisosVer = await dataSource.getRepository(GrupoPermiso).find({
      where: { idgrupo: In(grupoIds), idaccion: accionVer.idaccion },
    });
    const vistasPermitidas = new Set(permisosVer.map((p) => p.idvista));

    console.log(`Menú de "${usuario.username}" [${grupos}]:`);
    for (const padre of menus.filter((m) => m.idpadre == null)) {
      if (!padre.idvista || !vistasPermitidas.has(padre.idvista)) continue;
      console.log(`  ${padre.titulo} (${padre.vista?.ruta?.path})`);
      for (const hijo of menus.filter((m) => m.idpadre === padre.idmenu)) {
        if (!hijo.idvista || !vistasPermitidas.has(hijo.idvista)) continue;
        console.log(`    - ${hijo.titulo} (${hijo.vista?.ruta?.path})`);
      }
    }
    console.log('');
  }
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  const dataSource = app.get(DataSource);

  console.log('Limpiando tablas sys_*...');
  await clearSysTables(dataSource);

  console.log('Sembrando acciones...');
  const acciones = await seedAcciones(dataSource);

  console.log('Sembrando rutas...');
  const rutas = await seedRutas(dataSource);

  console.log('Sembrando vistas...');
  const vistas = await seedVistas(dataSource, rutas);

  console.log('Sembrando grupos...');
  const grupos = await seedGrupos(dataSource);

  console.log('Sembrando usuarios...');
  const usuarios = await seedUsuarios(dataSource);

  console.log('Asignando usuarios a grupos...');
  await seedUsuarioGrupos(dataSource, usuarios, grupos);

  console.log('Sembrando permisos por grupo...');
  await seedGrupoPermisos(dataSource, grupos, vistas, acciones);

  console.log('Sembrando menú...');
  await seedMenu(dataSource, vistas);

  await printResumen(dataSource);

  await app.close();
}

bootstrap().catch((err) => {
  console.error('Error en seed:', err);
  process.exit(1);
});
