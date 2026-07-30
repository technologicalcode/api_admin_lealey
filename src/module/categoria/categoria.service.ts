import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { PaginacionDto } from '../../core/dto/paginacion.dto';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { CambiarEstadoCategoriaDto } from './dto/cambiar-estado-categoria.dto';
import { CrearCategoriaDto } from './dto/crear-categoria.dto';
import { Categoria } from './entity/categoria.entity';
import { CategoriaTablaItem } from './interfaces/categoria-tabla-item.interface';

const COLUMNAS_ORDENABLES = [
  'idcategoria',
  'codigo_sku',
  'abreviatura',
  'nombre',
  'descripcion',
  'activo',
] as const;

@Injectable()
export class CategoriaService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  async crear(crearCategoriaDto: CrearCategoriaDto) {
    const codigoSkuExistente = await this.categoriaRepository.findOneBy({
      codigo_sku: crearCategoriaDto.codigo_sku,
    });

    if (codigoSkuExistente) {
      throw new ConflictException('Ya existe una categoría con ese código SKU');
    }

    const categoria = this.categoriaRepository.create({
      codigo_sku: crearCategoriaDto.codigo_sku,
      abreviatura: crearCategoriaDto.abreviatura,
      nombre: crearCategoriaDto.nombre,
      descripcion: crearCategoriaDto.descripcion ?? null,
      activo: crearCategoriaDto.activo ?? true,
    });

    const guardada = await this.categoriaRepository.save(categoria);

    return {
      message: 'Categoría creada',
      data: {
        idcategoria: guardada.idcategoria,
        codigo_sku: guardada.codigo_sku,
        abreviatura: guardada.abreviatura,
        nombre: guardada.nombre,
        descripcion: guardada.descripcion,
        activo: guardada.activo,
      },
    };
  }

  async listar(
    paginacion: PaginacionDto,
  ): Promise<ResultadoPaginado<CategoriaTablaItem>> {
    const { pagina, limite, skip, busqueda, ordenarPor, direccion } =
      paginacion;

    const where: FindOptionsWhere<Categoria>[] = busqueda
      ? [
          { codigo_sku: ILike(`%${busqueda}%`) },
          { abreviatura: ILike(`%${busqueda}%`) },
          { nombre: ILike(`%${busqueda}%`) },
          { descripcion: ILike(`%${busqueda}%`) },
        ]
      : [];

    const columnaOrden = COLUMNAS_ORDENABLES.includes(
      ordenarPor as (typeof COLUMNAS_ORDENABLES)[number],
    )
      ? (ordenarPor as (typeof COLUMNAS_ORDENABLES)[number])
      : 'idcategoria';

    const [filas, total] = await this.categoriaRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      select: {
        idcategoria: true,
        codigo_sku: true,
        abreviatura: true,
        nombre: true,
        descripcion: true,
        activo: true,
      },
      order: { [columnaOrden]: direccion },
      skip,
      take: limite,
    });

    const items: CategoriaTablaItem[] = filas.map((categoria, indice) => ({
      numero: skip + indice + 1,
      idcategoria: categoria.idcategoria,
      codigo_sku: categoria.codigo_sku,
      abreviatura: categoria.abreviatura,
      nombre: categoria.nombre,
      descripcion: categoria.descripcion,
      activo: categoria.activo,
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async cambiarEstado(
    idcategoria: number,
    cambiarEstadoDto: CambiarEstadoCategoriaDto,
  ) {
    const categoria = await this.categoriaRepository.findOneBy({ idcategoria });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    categoria.activo = cambiarEstadoDto.activo;
    await this.categoriaRepository.save(categoria);

    return {
      message: categoria.activo
        ? 'Categoría activada'
        : 'Categoría desactivada',
      data: {
        idcategoria: categoria.idcategoria,
        codigo_sku: categoria.codigo_sku,
        abreviatura: categoria.abreviatura,
        nombre: categoria.nombre,
        descripcion: categoria.descripcion,
        activo: categoria.activo,
      },
    };
  }
}
