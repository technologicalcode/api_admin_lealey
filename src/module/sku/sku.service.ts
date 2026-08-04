import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { Estampado } from '../estampado/entity/estampado.entity';
import { Modelo } from '../modelo/entity/modelo.entity';
import { Talla } from '../talla/entity/talla.entity';
import { Tela } from '../tela/entity/tela.entity';
import { ActualizarSkuDto } from './dto/actualizar-sku.dto';
import { CambiarEstadoSkuDto } from './dto/cambiar-estado-sku.dto';
import { CrearSkuDto } from './dto/crear-sku.dto';
import { ListarSkuDto } from './dto/listar-sku.dto';
import { Sku } from './entity/sku.entity';
import { SkuTablaItem } from './interfaces/sku-tabla-item.interface';

type ComponentesSku = {
  modelo: Modelo;
  talla: Talla;
  tela: Tela;
  estampado: Estampado | null;
};

@Injectable()
export class SkuService {
  constructor(
    @InjectRepository(Sku)
    private readonly skuRepository: Repository<Sku>,
    @InjectRepository(Modelo)
    private readonly modeloRepository: Repository<Modelo>,
    @InjectRepository(Talla)
    private readonly tallaRepository: Repository<Talla>,
    @InjectRepository(Tela)
    private readonly telaRepository: Repository<Tela>,
    @InjectRepository(Estampado)
    private readonly estampadoRepository: Repository<Estampado>,
  ) {}

  async crear(crearSkuDto: CrearSkuDto) {
    const componentes = await this.cargarComponentes({
      idmodelo: crearSkuDto.idmodelo,
      idtalla: crearSkuDto.idtalla,
      idtela: crearSkuDto.idtela,
      idestampado: crearSkuDto.idestampado ?? null,
    });

    await this.validarCombinacionDisponible({
      idmodelo: crearSkuDto.idmodelo,
      idtalla: crearSkuDto.idtalla,
      idtela: crearSkuDto.idtela,
      idestampado: crearSkuDto.idestampado ?? null,
    });

    const codigoSku = this.armarCodigoSku(componentes);
    await this.validarCodigoDisponible(codigoSku);

    const sku = this.skuRepository.create({
      idmodelo: crearSkuDto.idmodelo,
      idtalla: crearSkuDto.idtalla,
      idtela: crearSkuDto.idtela,
      idestampado: crearSkuDto.idestampado ?? null,
      sku: codigoSku,
      stock_actual: 0,
      stock_minimo: crearSkuDto.stock_minimo,
      cat_codigo_sku: componentes.modelo.categoria.codigo_sku,
      activo: crearSkuDto.activo ?? true,
    });

    const guardado = await this.skuRepository.save(sku);

    return {
      message: 'SKU creado',
      data: await this.detalle(guardado.idsku),
    };
  }

  async actualizar(idsku: number, actualizarSkuDto: ActualizarSkuDto) {
    const sku = await this.skuRepository.findOneBy({ idsku });

    if (!sku) {
      throw new NotFoundException('SKU no encontrado');
    }

    const idmodelo = actualizarSkuDto.idmodelo ?? sku.idmodelo;
    const idtalla = actualizarSkuDto.idtalla ?? sku.idtalla;
    const idtela = actualizarSkuDto.idtela ?? sku.idtela;
    const idestampado =
      actualizarSkuDto.idestampado !== undefined
        ? actualizarSkuDto.idestampado
        : sku.idestampado;

    const componentesCambiaron =
      idmodelo !== sku.idmodelo ||
      idtalla !== sku.idtalla ||
      idtela !== sku.idtela ||
      idestampado !== sku.idestampado;

    if (componentesCambiaron) {
      const componentes = await this.cargarComponentes({
        idmodelo,
        idtalla,
        idtela,
        idestampado,
      });

      await this.validarCombinacionDisponible(
        { idmodelo, idtalla, idtela, idestampado },
        idsku,
      );

      const codigoSku = this.armarCodigoSku(componentes);
      await this.validarCodigoDisponible(codigoSku, idsku);

      sku.idmodelo = idmodelo;
      sku.idtalla = idtalla;
      sku.idtela = idtela;
      sku.idestampado = idestampado;
      sku.sku = codigoSku;
      sku.cat_codigo_sku = componentes.modelo.categoria.codigo_sku;
    }

    if (actualizarSkuDto.stock_minimo !== undefined) {
      sku.stock_minimo = actualizarSkuDto.stock_minimo;
    }

    if (actualizarSkuDto.activo !== undefined) {
      sku.activo = actualizarSkuDto.activo;
    }

    await this.skuRepository.save(sku);

    return {
      message: 'SKU actualizado',
      data: await this.detalle(idsku),
    };
  }

  async listar(
    filtros: ListarSkuDto,
  ): Promise<ResultadoPaginado<SkuTablaItem>> {
    const {
      pagina,
      limite,
      skip,
      busqueda,
      ordenarPor,
      direccion,
      idmodelo,
      idtalla,
      idtela,
      idestampado,
      reponer,
    } = filtros;

    const qb = this.skuRepository
      .createQueryBuilder('sku')
      .leftJoinAndSelect('sku.modelo', 'modelo')
      .leftJoinAndSelect('modelo.categoria', 'categoria')
      .leftJoinAndSelect('sku.talla', 'talla')
      .leftJoinAndSelect('sku.tela', 'tela')
      .leftJoinAndSelect('sku.estampado', 'estampado');

    if (idmodelo) {
      qb.andWhere('sku.idmodelo = :idmodelo', { idmodelo });
    }

    if (idtalla) {
      qb.andWhere('sku.idtalla = :idtalla', { idtalla });
    }

    if (idtela) {
      qb.andWhere('sku.idtela = :idtela', { idtela });
    }

    if (idestampado) {
      qb.andWhere('sku.idestampado = :idestampado', { idestampado });
    }

    if (reponer === true) {
      qb.andWhere('sku.stock_actual <= sku.stock_minimo');
    }

    if (reponer === false) {
      qb.andWhere('sku.stock_actual > sku.stock_minimo');
    }

    if (busqueda?.trim()) {
      const term = `%${busqueda.trim()}%`;
      qb.andWhere(
        `(sku.sku ILIKE :term
          OR modelo.descripcion ILIKE :term
          OR modelo.abreviatura ILIKE :term
          OR talla.talla ILIKE :term
          OR tela.descripcion ILIKE :term
          OR estampado.descripcion ILIKE :term
          OR categoria.nombre ILIKE :term)`,
        { term },
      );
    }

    const columnasOrdenables = [
      'idsku',
      'sku',
      'stock_actual',
      'stock_minimo',
      'activo',
    ] as const;

    const columnaOrden = columnasOrdenables.includes(
      ordenarPor as (typeof columnasOrdenables)[number],
    )
      ? (ordenarPor as (typeof columnasOrdenables)[number])
      : 'idsku';

    qb.orderBy(`sku.${columnaOrden}`, direccion).skip(skip).take(limite);

    const [filas, total] = await qb.getManyAndCount();

    const items = filas.map((sku, indice) => ({
      numero: skip + indice + 1,
      ...this.mapear(sku),
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async cambiarEstado(idsku: number, cambiarEstadoDto: CambiarEstadoSkuDto) {
    const sku = await this.skuRepository.findOneBy({ idsku });

    if (!sku) {
      throw new NotFoundException('SKU no encontrado');
    }

    sku.activo = cambiarEstadoDto.activo;
    await this.skuRepository.save(sku);

    return {
      message: sku.activo ? 'SKU activado' : 'SKU desactivado',
      data: await this.detalle(idsku),
    };
  }

  private async detalle(idsku: number): Promise<Omit<SkuTablaItem, 'numero'>> {
    const sku = await this.skuRepository.findOne({
      where: { idsku },
      relations: {
        modelo: { categoria: true },
        talla: true,
        tela: true,
        estampado: true,
      },
    });

    if (!sku) {
      throw new NotFoundException('SKU no encontrado');
    }

    return this.mapear(sku);
  }

  private mapear(sku: Sku): Omit<SkuTablaItem, 'numero'> {
    return {
      idsku: sku.idsku,
      sku: sku.sku,
      idmodelo: sku.idmodelo,
      modelo: sku.modelo?.descripcion ?? '',
      idtalla: sku.idtalla,
      talla: sku.talla?.talla ?? '',
      idtela: sku.idtela,
      tela: sku.tela?.descripcion ?? '',
      idestampado: sku.idestampado,
      estampado: sku.estampado?.descripcion ?? null,
      idcategoria: sku.modelo?.idcategoria ?? 0,
      categoria: sku.modelo?.categoria?.nombre ?? '',
      stock_actual: sku.stock_actual,
      stock_minimo: sku.stock_minimo,
      reponer: sku.stock_actual <= sku.stock_minimo,
      activo: sku.activo,
    };
  }

  /**
   * Formato: {abreviatura_modelo}-{codigo_tela}-{codigo_talla}-{id_estampado|0}-{codigo_categoria}
   * Ejemplo: PE-J-4-1-Z  |  sin estampado: PE-J-4-0-Z
   */
  private armarCodigoSku(componentes: ComponentesSku): string {
    const { modelo, talla, tela, estampado } = componentes;
    const idEstampado = estampado?.idestampado ?? 0;
    const codigoCategoria = modelo.categoria.codigo_sku;

    return `${modelo.abreviatura}-${tela.codigo_sku}-${talla.codigo_sku}-${idEstampado}-${codigoCategoria}`;
  }

  private async cargarComponentes(ids: {
    idmodelo: number;
    idtalla: number;
    idtela: number;
    idestampado: number | null;
  }): Promise<ComponentesSku> {
    const modelo = await this.modeloRepository.findOne({
      where: { idmodelo: ids.idmodelo },
      relations: { categoria: true },
    });

    if (!modelo || !modelo.activo) {
      throw new NotFoundException('Modelo no encontrado o inactivo');
    }

    if (!modelo.categoria || !modelo.categoria.activo) {
      throw new NotFoundException('Categoría del modelo no encontrada o inactiva');
    }

    const talla = await this.tallaRepository.findOneBy({
      idtalla: ids.idtalla,
    });

    if (!talla || !talla.activo) {
      throw new NotFoundException('Talla no encontrada o inactiva');
    }

    const tela = await this.telaRepository.findOneBy({ idtela: ids.idtela });

    if (!tela || !tela.activo) {
      throw new NotFoundException('Tela no encontrada o inactiva');
    }

    let estampado: Estampado | null = null;

    if (ids.idestampado != null) {
      estampado = await this.estampadoRepository.findOneBy({
        idestampado: ids.idestampado,
      });

      if (!estampado || !estampado.activo) {
        throw new NotFoundException('Estampado no encontrado o inactivo');
      }
    }

    return { modelo, talla, tela, estampado };
  }

  private async validarCombinacionDisponible(
    ids: {
      idmodelo: number;
      idtalla: number;
      idtela: number;
      idestampado: number | null;
    },
    idskuExcluido?: number,
  ) {
    const where =
      ids.idestampado == null
        ? {
            idmodelo: ids.idmodelo,
            idtalla: ids.idtalla,
            idtela: ids.idtela,
            idestampado: IsNull(),
            ...(idskuExcluido ? { idsku: Not(idskuExcluido) } : {}),
          }
        : {
            idmodelo: ids.idmodelo,
            idtalla: ids.idtalla,
            idtela: ids.idtela,
            idestampado: ids.idestampado,
            ...(idskuExcluido ? { idsku: Not(idskuExcluido) } : {}),
          };

    const existente = await this.skuRepository.findOne({ where });

    if (existente) {
      throw new ConflictException(
        'Ya existe un SKU con esa combinación de modelo, talla, tela y estampado',
      );
    }
  }

  private async validarCodigoDisponible(
    codigoSku: string,
    idskuExcluido?: number,
  ) {
    const existente = await this.skuRepository.findOne({
      where: idskuExcluido
        ? { sku: codigoSku, idsku: Not(idskuExcluido) }
        : { sku: codigoSku },
    });

    if (existente) {
      throw new ConflictException(`Ya existe el SKU ${codigoSku}`);
    }
  }
}
