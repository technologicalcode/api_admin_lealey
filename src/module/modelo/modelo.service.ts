import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { Categoria } from '../categoria/entity/categoria.entity';
import { ActualizarModeloDto } from './dto/actualizar-modelo.dto';
import { CambiarEstadoModeloDto } from './dto/cambiar-estado-modelo.dto';
import { CrearModeloDto } from './dto/crear-modelo.dto';
import { ListarModeloDto } from './dto/listar-modelo.dto';
import { Modelo } from './entity/modelo.entity';
import { ModeloTablaItem } from './interfaces/modelo-tabla-item.interface';

const COLUMNAS_ORDENABLES = [
  'idmodelo',
  'descripcion',
  'abreviatura',
  'idcategoria',
  'precio',
  'precio_igv',
  'activo',
] as const;

@Injectable()
export class ModeloService {
  constructor(
    @InjectRepository(Modelo)
    private readonly modeloRepository: Repository<Modelo>,
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  async crear(crearModeloDto: CrearModeloDto) {
    await this.validarCategoria(crearModeloDto.idcategoria);
    await this.validarAbreviaturaDisponible(crearModeloDto.abreviatura);

    const modelo = this.modeloRepository.create({
      descripcion: crearModeloDto.descripcion,
      abreviatura: crearModeloDto.abreviatura,
      idcategoria: crearModeloDto.idcategoria,
      precio: crearModeloDto.precio,
      precio_igv: crearModeloDto.precio_igv,
      activo: crearModeloDto.activo ?? true,
    });

    const guardado = await this.modeloRepository.save(modelo);

    return {
      message: 'Modelo creado',
      data: await this.detalle(guardado.idmodelo),
    };
  }

  async actualizar(idmodelo: number, actualizarModeloDto: ActualizarModeloDto) {
    const modelo = await this.modeloRepository.findOneBy({ idmodelo });

    if (!modelo) {
      throw new NotFoundException('Modelo no encontrado');
    }

    if (actualizarModeloDto.idcategoria !== undefined) {
      await this.validarCategoria(actualizarModeloDto.idcategoria);
    }

    if (
      actualizarModeloDto.abreviatura !== undefined &&
      actualizarModeloDto.abreviatura !== modelo.abreviatura
    ) {
      await this.validarAbreviaturaDisponible(
        actualizarModeloDto.abreviatura,
        idmodelo,
      );
    }

    this.modeloRepository.merge(modelo, actualizarModeloDto);
    await this.modeloRepository.save(modelo);

    return {
      message: 'Modelo actualizado',
      data: await this.detalle(idmodelo),
    };
  }

  async listar(
    listarModeloDto: ListarModeloDto,
  ): Promise<ResultadoPaginado<ModeloTablaItem>> {
    const {
      pagina,
      limite,
      skip,
      busqueda,
      ordenarPor,
      direccion,
      idcategoria,
    } = listarModeloDto;

    const qb = this.modeloRepository
      .createQueryBuilder('modelo')
      .leftJoinAndSelect('modelo.categoria', 'categoria');

    if (idcategoria) {
      qb.andWhere('modelo.idcategoria = :idcategoria', { idcategoria });
    }

    if (busqueda?.trim()) {
      const term = `%${busqueda.trim()}%`;
      qb.andWhere(
        '(modelo.descripcion ILIKE :term OR modelo.abreviatura ILIKE :term OR categoria.nombre ILIKE :term)',
        { term },
      );
    }

    const columnaOrden = COLUMNAS_ORDENABLES.includes(
      ordenarPor as (typeof COLUMNAS_ORDENABLES)[number],
    )
      ? (ordenarPor as (typeof COLUMNAS_ORDENABLES)[number])
      : 'idmodelo';

    qb.orderBy(`modelo.${columnaOrden}`, direccion)
      .skip(skip)
      .take(limite);

    const [filas, total] = await qb.getManyAndCount();

    const items: ModeloTablaItem[] = filas.map((modelo, indice) => ({
      numero: skip + indice + 1,
      idmodelo: modelo.idmodelo,
      descripcion: modelo.descripcion,
      abreviatura: modelo.abreviatura,
      idcategoria: modelo.idcategoria,
      categoria: modelo.categoria?.nombre ?? '',
      precio: Number(modelo.precio),
      precio_igv: Number(modelo.precio_igv),
      activo: modelo.activo,
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async cambiarEstado(
    idmodelo: number,
    cambiarEstadoDto: CambiarEstadoModeloDto,
  ) {
    const modelo = await this.modeloRepository.findOne({
      where: { idmodelo },
      relations: { categoria: true },
    });

    if (!modelo) {
      throw new NotFoundException('Modelo no encontrado');
    }

    modelo.activo = cambiarEstadoDto.activo;
    await this.modeloRepository.save(modelo);

    return {
      message: modelo.activo ? 'Modelo activado' : 'Modelo desactivado',
      data: {
        idmodelo: modelo.idmodelo,
        descripcion: modelo.descripcion,
        abreviatura: modelo.abreviatura,
        idcategoria: modelo.idcategoria,
        categoria: modelo.categoria?.nombre ?? '',
        precio: Number(modelo.precio),
        precio_igv: Number(modelo.precio_igv),
        activo: modelo.activo,
      },
    };
  }

  private async detalle(
    idmodelo: number,
  ): Promise<Omit<ModeloTablaItem, 'numero'>> {
    const modelo = await this.modeloRepository.findOne({
      where: { idmodelo },
      relations: { categoria: true },
    });

    if (!modelo) {
      throw new NotFoundException('Modelo no encontrado');
    }

    return {
      idmodelo: modelo.idmodelo,
      descripcion: modelo.descripcion,
      abreviatura: modelo.abreviatura,
      idcategoria: modelo.idcategoria,
      categoria: modelo.categoria?.nombre ?? '',
      precio: Number(modelo.precio),
      precio_igv: Number(modelo.precio_igv),
      activo: modelo.activo,
    };
  }

  private async validarCategoria(idcategoria: number) {
    const categoria = await this.categoriaRepository.findOneBy({ idcategoria });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }
  }

  private async validarAbreviaturaDisponible(
    abreviatura: string,
    idmodeloExcluido?: number,
  ) {
    const existente = await this.modeloRepository.findOne({
      where: idmodeloExcluido
        ? { abreviatura, idmodelo: Not(idmodeloExcluido) }
        : { abreviatura },
    });

    if (existente) {
      throw new ConflictException('Ya existe un modelo con esa abreviatura');
    }
  }
}
