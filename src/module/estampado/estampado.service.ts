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
import { ActualizarEstampadoDto } from './dto/actualizar-estampado.dto';
import { CambiarEstadoEstampadoDto } from './dto/cambiar-estado-estampado.dto';
import { CrearEstampadoDto } from './dto/crear-estampado.dto';
import { Estampado } from './entity/estampado.entity';
import { EstampadoTablaItem } from './interfaces/estampado-tabla-item.interface';

const COLUMNAS_ORDENABLES = [
  'idestampado',
  'descripcion',
  'url_img',
  'activo',
] as const;

@Injectable()
export class EstampadoService {
  constructor(
    @InjectRepository(Estampado)
    private readonly estampadoRepository: Repository<Estampado>,
  ) {}

  async crear(crearEstampadoDto: CrearEstampadoDto) {
    await this.validarDescripcionDisponible(crearEstampadoDto.descripcion);

    const estampado = this.estampadoRepository.create({
      descripcion: crearEstampadoDto.descripcion,
      url_img: crearEstampadoDto.url_img,
      activo: crearEstampadoDto.activo ?? true,
    });

    const guardado = await this.estampadoRepository.save(estampado);

    return {
      message: 'Estampado creado',
      data: this.mapear(guardado),
    };
  }

  async actualizar(
    idestampado: number,
    actualizarEstampadoDto: ActualizarEstampadoDto,
  ) {
    const estampado = await this.estampadoRepository.findOneBy({
      idestampado,
    });

    if (!estampado) {
      throw new NotFoundException('Estampado no encontrado');
    }

    if (
      actualizarEstampadoDto.descripcion !== undefined &&
      actualizarEstampadoDto.descripcion !== estampado.descripcion
    ) {
      await this.validarDescripcionDisponible(
        actualizarEstampadoDto.descripcion,
        idestampado,
      );
    }

    this.estampadoRepository.merge(estampado, actualizarEstampadoDto);
    const guardado = await this.estampadoRepository.save(estampado);

    return {
      message: 'Estampado actualizado',
      data: this.mapear(guardado),
    };
  }

  async listar(
    paginacion: PaginacionDto,
  ): Promise<ResultadoPaginado<EstampadoTablaItem>> {
    const { pagina, limite, skip, busqueda, ordenarPor, direccion } =
      paginacion;

    const where: FindOptionsWhere<Estampado>[] = busqueda
      ? [
          { descripcion: ILike(`%${busqueda}%`) },
          { url_img: ILike(`%${busqueda}%`) },
        ]
      : [];

    const columnaOrden = COLUMNAS_ORDENABLES.includes(
      ordenarPor as (typeof COLUMNAS_ORDENABLES)[number],
    )
      ? (ordenarPor as (typeof COLUMNAS_ORDENABLES)[number])
      : 'idestampado';

    const [filas, total] = await this.estampadoRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      select: {
        idestampado: true,
        descripcion: true,
        url_img: true,
        activo: true,
      },
      order: { [columnaOrden]: direccion },
      skip,
      take: limite,
    });

    const items: EstampadoTablaItem[] = filas.map((fila, indice) => ({
      numero: skip + indice + 1,
      ...this.mapear(fila),
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async cambiarEstado(
    idestampado: number,
    cambiarEstadoDto: CambiarEstadoEstampadoDto,
  ) {
    const estampado = await this.estampadoRepository.findOneBy({
      idestampado,
    });

    if (!estampado) {
      throw new NotFoundException('Estampado no encontrado');
    }

    estampado.activo = cambiarEstadoDto.activo;
    const guardado = await this.estampadoRepository.save(estampado);

    return {
      message: guardado.activo ? 'Estampado activado' : 'Estampado desactivado',
      data: this.mapear(guardado),
    };
  }

  private mapear(estampado: Estampado): Omit<EstampadoTablaItem, 'numero'> {
    return {
      idestampado: estampado.idestampado,
      descripcion: estampado.descripcion,
      url_img: estampado.url_img,
      activo: estampado.activo,
    };
  }

  private async validarDescripcionDisponible(
    descripcion: string,
    idestampadoExcluido?: number,
  ) {
    const existente = await this.estampadoRepository.findOne({
      where: idestampadoExcluido
        ? { descripcion, idestampado: Not(idestampadoExcluido) }
        : { descripcion },
    });

    if (existente) {
      throw new ConflictException(
        'Ya existe un estampado con esa descripción',
      );
    }
  }
}
