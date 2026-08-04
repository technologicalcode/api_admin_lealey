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
import { ActualizarTelaDto } from './dto/actualizar-tela.dto';
import { CambiarEstadoTelaDto } from './dto/cambiar-estado-tela.dto';
import { CrearTelaDto } from './dto/crear-tela.dto';
import { Tela } from './entity/tela.entity';
import { TelaTablaItem } from './interfaces/tela-tabla-item.interface';

const COLUMNAS_ORDENABLES = [
  'idtela',
  'descripcion',
  'codigo_sku',
  'abreviatura',
  'activo',
] as const;

@Injectable()
export class TelaService {
  constructor(
    @InjectRepository(Tela)
    private readonly telaRepository: Repository<Tela>,
  ) {}

  async crear(crearTelaDto: CrearTelaDto) {
    await this.validarCodigoSkuDisponible(crearTelaDto.codigo_sku);
    await this.validarAbreviaturaDisponible(crearTelaDto.abreviatura);

    const tela = this.telaRepository.create({
      descripcion: crearTelaDto.descripcion,
      codigo_sku: crearTelaDto.codigo_sku,
      abreviatura: crearTelaDto.abreviatura,
      activo: crearTelaDto.activo ?? true,
    });

    const guardada = await this.telaRepository.save(tela);

    return {
      message: 'Tela creada',
      data: this.mapear(guardada),
    };
  }

  async actualizar(idtela: number, actualizarTelaDto: ActualizarTelaDto) {
    const tela = await this.telaRepository.findOneBy({ idtela });

    if (!tela) {
      throw new NotFoundException('Tela no encontrada');
    }

    if (
      actualizarTelaDto.codigo_sku !== undefined &&
      actualizarTelaDto.codigo_sku !== tela.codigo_sku
    ) {
      await this.validarCodigoSkuDisponible(
        actualizarTelaDto.codigo_sku,
        idtela,
      );
    }

    if (
      actualizarTelaDto.abreviatura !== undefined &&
      actualizarTelaDto.abreviatura !== tela.abreviatura
    ) {
      await this.validarAbreviaturaDisponible(
        actualizarTelaDto.abreviatura,
        idtela,
      );
    }

    this.telaRepository.merge(tela, actualizarTelaDto);
    const guardada = await this.telaRepository.save(tela);

    return {
      message: 'Tela actualizada',
      data: this.mapear(guardada),
    };
  }

  async listar(
    paginacion: PaginacionDto,
  ): Promise<ResultadoPaginado<TelaTablaItem>> {
    const { pagina, limite, skip, busqueda, ordenarPor, direccion } =
      paginacion;

    const where: FindOptionsWhere<Tela>[] = busqueda
      ? [
          { descripcion: ILike(`%${busqueda}%`) },
          { codigo_sku: ILike(`%${busqueda}%`) },
          { abreviatura: ILike(`%${busqueda}%`) },
        ]
      : [];

    const columnaOrden = COLUMNAS_ORDENABLES.includes(
      ordenarPor as (typeof COLUMNAS_ORDENABLES)[number],
    )
      ? (ordenarPor as (typeof COLUMNAS_ORDENABLES)[number])
      : 'idtela';

    const [filas, total] = await this.telaRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      select: {
        idtela: true,
        descripcion: true,
        codigo_sku: true,
        abreviatura: true,
        activo: true,
      },
      order: { [columnaOrden]: direccion },
      skip,
      take: limite,
    });

    const items: TelaTablaItem[] = filas.map((fila, indice) => ({
      numero: skip + indice + 1,
      ...this.mapear(fila),
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async cambiarEstado(idtela: number, cambiarEstadoDto: CambiarEstadoTelaDto) {
    const tela = await this.telaRepository.findOneBy({ idtela });

    if (!tela) {
      throw new NotFoundException('Tela no encontrada');
    }

    tela.activo = cambiarEstadoDto.activo;
    const guardada = await this.telaRepository.save(tela);

    return {
      message: guardada.activo ? 'Tela activada' : 'Tela desactivada',
      data: this.mapear(guardada),
    };
  }

  private mapear(tela: Tela): Omit<TelaTablaItem, 'numero'> {
    return {
      idtela: tela.idtela,
      descripcion: tela.descripcion,
      codigo_sku: tela.codigo_sku,
      abreviatura: tela.abreviatura,
      activo: tela.activo,
    };
  }

  private async validarCodigoSkuDisponible(
    codigo_sku: string,
    idtelaExcluida?: number,
  ) {
    const existente = await this.telaRepository.findOne({
      where: idtelaExcluida
        ? { codigo_sku, idtela: Not(idtelaExcluida) }
        : { codigo_sku },
    });

    if (existente) {
      throw new ConflictException('Ya existe una tela con ese código SKU');
    }
  }

  private async validarAbreviaturaDisponible(
    abreviatura: string,
    idtelaExcluida?: number,
  ) {
    const existente = await this.telaRepository.findOne({
      where: idtelaExcluida
        ? { abreviatura, idtela: Not(idtelaExcluida) }
        : { abreviatura },
    });

    if (existente) {
      throw new ConflictException('Ya existe una tela con esa abreviatura');
    }
  }
}
