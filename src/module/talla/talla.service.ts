import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Not, Repository } from 'typeorm';
import { PaginacionDto } from '../../core/dto/paginacion.dto';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { ActualizarTallaDto } from './dto/actualizar-talla.dto';
import { CambiarEstadoTallaDto } from './dto/cambiar-estado-talla.dto';
import { CrearTallaDto } from './dto/crear-talla.dto';
import { Talla } from './entity/talla.entity';
import { TallaTablaItem } from './interfaces/talla-tabla-item.interface';

const COLUMNAS_ORDENABLES = [
  'idtalla',
  'talla',
  'codigo_sku',
  'activo',
] as const;

@Injectable()
export class TallaService {
  constructor(
    @InjectRepository(Talla)
    private readonly tallaRepository: Repository<Talla>,
  ) {}

  async crear(crearTallaDto: CrearTallaDto) {
    await this.validarCodigoSkuDisponible(crearTallaDto.codigo_sku);
    await this.validarTallaDisponible(crearTallaDto.talla);

    const talla = this.tallaRepository.create({
      talla: crearTallaDto.talla,
      codigo_sku: crearTallaDto.codigo_sku,
      activo: crearTallaDto.activo ?? true,
    });

    const guardada = await this.tallaRepository.save(talla);

    return {
      message: 'Talla creada',
      data: this.mapear(guardada),
    };
  }

  async actualizar(idtalla: number, actualizarTallaDto: ActualizarTallaDto) {
    const talla = await this.tallaRepository.findOneBy({ idtalla });

    if (!talla) {
      throw new NotFoundException('Talla no encontrada');
    }

    if (
      actualizarTallaDto.codigo_sku !== undefined &&
      actualizarTallaDto.codigo_sku !== talla.codigo_sku
    ) {
      await this.validarCodigoSkuDisponible(
        actualizarTallaDto.codigo_sku,
        idtalla,
      );
    }

    if (
      actualizarTallaDto.talla !== undefined &&
      actualizarTallaDto.talla !== talla.talla
    ) {
      await this.validarTallaDisponible(actualizarTallaDto.talla, idtalla);
    }

    this.tallaRepository.merge(talla, actualizarTallaDto);
    const guardada = await this.tallaRepository.save(talla);

    return {
      message: 'Talla actualizada',
      data: this.mapear(guardada),
    };
  }

  async listar(
    paginacion: PaginacionDto,
  ): Promise<ResultadoPaginado<TallaTablaItem>> {
    const { pagina, limite, skip, busqueda, ordenarPor, direccion } =
      paginacion;

    const where: FindOptionsWhere<Talla>[] = busqueda
      ? [
          { talla: ILike(`%${busqueda}%`) },
          { codigo_sku: ILike(`%${busqueda}%`) },
        ]
      : [];

    const columnaOrden = COLUMNAS_ORDENABLES.includes(
      ordenarPor as (typeof COLUMNAS_ORDENABLES)[number],
    )
      ? (ordenarPor as (typeof COLUMNAS_ORDENABLES)[number])
      : 'idtalla';

    const [filas, total] = await this.tallaRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      select: {
        idtalla: true,
        talla: true,
        codigo_sku: true,
        activo: true,
      },
      order: { [columnaOrden]: direccion },
      skip,
      take: limite,
    });

    const items: TallaTablaItem[] = filas.map((fila, indice) => ({
      numero: skip + indice + 1,
      ...this.mapear(fila),
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async cambiarEstado(
    idtalla: number,
    cambiarEstadoDto: CambiarEstadoTallaDto,
  ) {
    const talla = await this.tallaRepository.findOneBy({ idtalla });

    if (!talla) {
      throw new NotFoundException('Talla no encontrada');
    }

    talla.activo = cambiarEstadoDto.activo;
    const guardada = await this.tallaRepository.save(talla);

    return {
      message: guardada.activo ? 'Talla activada' : 'Talla desactivada',
      data: this.mapear(guardada),
    };
  }

  private mapear(talla: Talla): Omit<TallaTablaItem, 'numero'> {
    return {
      idtalla: talla.idtalla,
      talla: talla.talla,
      codigo_sku: talla.codigo_sku,
      activo: talla.activo,
    };
  }

  private async validarCodigoSkuDisponible(
    codigo_sku: string,
    idtallaExcluida?: number,
  ) {
    const existente = await this.tallaRepository.findOne({
      where: idtallaExcluida
        ? { codigo_sku, idtalla: Not(idtallaExcluida) }
        : { codigo_sku },
    });

    if (existente) {
      throw new ConflictException('Ya existe una talla con ese código SKU');
    }
  }

  private async validarTallaDisponible(
    talla: string,
    idtallaExcluida?: number,
  ) {
    const existente = await this.tallaRepository.findOne({
      where: idtallaExcluida
        ? { talla, idtalla: Not(idtallaExcluida) }
        : { talla },
    });

    if (existente) {
      throw new ConflictException('Ya existe una talla con ese nombre');
    }
  }
}
