import { NestFactory } from '@nestjs/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { DataSource, EntityManager } from 'typeorm';
import { AppModule } from '../app.module';

type DepartamentoJson = {
  id: number;
  departamento: string;
};

type ProvinciaJson = {
  id: number;
  provincia: string;
};

type DistritoJson = {
  id: number;
  distrito: string;
  provincia_id: number;
  departamento_id: number;
};

const UBIGEO_DIR = join(process.cwd(), 'ubigeo');

/** Miraflores - Lima Metropolitana (código INEI 150122) */
const UBIGEO_DEFAULT_CLIENTES = {
  id_dpto: 15,
  id_prov: 128,
  id_dtto: 1314,
};

function leerJson<T>(archivo: string, clave: string): T[] {
  const raw = JSON.parse(readFileSync(join(UBIGEO_DIR, archivo), 'utf8'));
  const data = raw[clave] as T[];
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`No se encontró data en ${archivo} (${clave})`);
  }
  return data;
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

function escapeLiteral(value: string): string {
  return value.replace(/'/g, "''");
}

async function insertBatch(
  manager: EntityManager,
  sqlPrefix: string,
  filas: string[],
) {
  for (const grupo of chunk(filas, 500)) {
    await manager.query(`${sqlPrefix} ${grupo.join(', ')}`);
  }
}

async function seedUbigeo() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  const ds = app.get(DataSource);

  const departamentos = leerJson<DepartamentoJson>(
    '1_ubigeo_departamentos.json',
    'ubigeo_departamentos',
  );
  const provincias = leerJson<ProvinciaJson>(
    '2_ubigeo_provincias.json',
    'ubigeo_provincias',
  );
  const distritos = leerJson<DistritoJson>(
    '3_ubigeo_distritos.json',
    'ubigeo_distritos',
  );

  console.log(
    `Cargando ubigeo: ${departamentos.length} deptos, ${provincias.length} provincias, ${distritos.length} distritos`,
  );

  await ds.transaction(async (manager) => {
    const fkRows: Array<{ conname: string }> = await manager.query(`
      SELECT conname
      FROM pg_constraint
      WHERE conrelid = 'cliente'::regclass
        AND confrelid = 'ubigeo'::regclass
        AND contype = 'f'
    `);

    for (const { conname } of fkRows) {
      await manager.query(
        `ALTER TABLE cliente DROP CONSTRAINT IF EXISTS "${conname}"`,
      );
    }

    await manager.query(`
      TRUNCATE TABLE ubigeo, distrito, provincia, departamento
      RESTART IDENTITY
    `);

    await insertBatch(
      manager,
      'INSERT INTO departamento (id_dpto, descripcion) VALUES',
      departamentos.map(
        (d) => `(${d.id}, '${escapeLiteral(d.departamento)}')`,
      ),
    );

    await insertBatch(
      manager,
      'INSERT INTO provincia (id_prov, descripcion) VALUES',
      provincias.map((p) => `(${p.id}, '${escapeLiteral(p.provincia)}')`),
    );

    await insertBatch(
      manager,
      'INSERT INTO distrito (id_dtto, descripcion) VALUES',
      distritos.map((d) => `(${d.id}, '${escapeLiteral(d.distrito)}')`),
    );

    // 1 ubigeo por distrito; id_ubigeo = id distrito (IDs estables)
    await insertBatch(
      manager,
      'INSERT INTO ubigeo (id_ubigeo, id_dtto, id_prov, id_dpto) VALUES',
      distritos.map(
        (d) =>
          `(${d.id}, ${d.id}, ${d.provincia_id}, ${d.departamento_id})`,
      ),
    );

    await manager.query(`
      SELECT setval(
        pg_get_serial_sequence('departamento', 'id_dpto'),
        COALESCE((SELECT MAX(id_dpto) FROM departamento), 1)
      )
    `);
    await manager.query(`
      SELECT setval(
        pg_get_serial_sequence('provincia', 'id_prov'),
        COALESCE((SELECT MAX(id_prov) FROM provincia), 1)
      )
    `);
    await manager.query(`
      SELECT setval(
        pg_get_serial_sequence('distrito', 'id_dtto'),
        COALESCE((SELECT MAX(id_dtto) FROM distrito), 1)
      )
    `);
    await manager.query(`
      SELECT setval(
        pg_get_serial_sequence('ubigeo', 'id_ubigeo'),
        COALESCE((SELECT MAX(id_ubigeo) FROM ubigeo), 1)
      )
    `);

    const defaultUbigeo: Array<{ id_ubigeo: number }> = await manager.query(
      `
      SELECT id_ubigeo
      FROM ubigeo
      WHERE id_dpto = $1 AND id_prov = $2 AND id_dtto = $3
      LIMIT 1
      `,
      [
        UBIGEO_DEFAULT_CLIENTES.id_dpto,
        UBIGEO_DEFAULT_CLIENTES.id_prov,
        UBIGEO_DEFAULT_CLIENTES.id_dtto,
      ],
    );

    if (!defaultUbigeo[0]?.id_ubigeo) {
      throw new Error(
        'No se encontró ubigeo por defecto (Lima / Lima / Miraflores)',
      );
    }

    const idUbigeoDefault = Number(defaultUbigeo[0].id_ubigeo);

    await manager.query(`UPDATE cliente SET id_ubigeo = $1`, [
      idUbigeoDefault,
    ]);

    const [{ total_clientes }] = await manager.query(
      `SELECT COUNT(*)::int AS total_clientes FROM cliente`,
    );

    await manager.query(`
      ALTER TABLE cliente
      ADD CONSTRAINT "FK_cliente_ubigeo"
      FOREIGN KEY (id_ubigeo) REFERENCES ubigeo(id_ubigeo)
    `);

    console.log(
      `Clientes reasignados a Miraflores-Lima (id_ubigeo=${idUbigeoDefault}): ${total_clientes}`,
    );
  });

  const counts = await ds.query(`
    SELECT
      (SELECT COUNT(*)::int FROM departamento) AS departamentos,
      (SELECT COUNT(*)::int FROM provincia) AS provincias,
      (SELECT COUNT(*)::int FROM distrito) AS distritos,
      (SELECT COUNT(*)::int FROM ubigeo) AS ubigeos,
      (SELECT COUNT(*)::int FROM cliente) AS clientes
  `);

  console.log('Ubigeo cargado:', counts[0]);
  await app.close();
}

seedUbigeo().catch((error) => {
  console.error('Error al cargar ubigeo:', error);
  process.exit(1);
});
