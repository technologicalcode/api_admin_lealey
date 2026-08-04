import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { Sku } from '../sku/entity/sku.entity';
import { CrearMovimientoDto } from './dto/crear-movimiento.dto';
import { ListarMovimientoDto } from './dto/listar-movimiento.dto';
import { Movimiento } from './entity/movimiento.entity';
import { MovimientoTablaItem } from './interfaces/movimiento-tabla-item.interface';

const TIPO_ENTRADA = 1;
const TIPO_AJUSTE = 2;

@Injectable()
export class MovimientoService {
  constructor(
    @InjectRepository(Movimiento)
    private readonly movimientoRepository: Repository<Movimiento>,
    private readonly dataSource: DataSource,
  ) {}

  async crear(crearMovimientoDto: CrearMovimientoDto, idusuario: number) {
    return this.dataSource.transaction(async (manager) => {
      const skuRepo = manager.getRepository(Sku);
      const movimientoRepo = manager.getRepository(Movimiento);

      const sku = await skuRepo.findOne({
        where: { idsku: crearMovimientoDto.idsku },
        lock: { mode: 'pessimistic_write' },
      });

      if (!sku) {
        throw new NotFoundException('SKU no encontrado');
      }

      if (!sku.activo) {
        throw new BadRequestException(
          'No se puede mover stock de un SKU inactivo',
        );
      }

      const stockAnterior = sku.stock_actual;
      let cantidad: number;
      let aRemplazar: number | null = null;
      let stockNuevo: number;

      if (crearMovimientoDto.tipo === TIPO_ENTRADA) {
        if (
          crearMovimientoDto.cantidad == null ||
          crearMovimientoDto.cantidad <= 0
        ) {
          throw new BadRequestException(
            'En una entrada la cantidad debe ser mayor a 0',
          );
        }

        if (crearMovimientoDto.a_remplazar != null) {
          throw new BadRequestException(
            'En una entrada no se usa a_remplazar',
          );
        }

        cantidad = crearMovimientoDto.cantidad;
        stockNuevo = stockAnterior + cantidad;
      } else if (crearMovimientoDto.tipo === TIPO_AJUSTE) {
        if (crearMovimientoDto.a_remplazar == null) {
          throw new BadRequestException(
            'En un ajuste debes enviar a_remplazar (stock físico contado)',
          );
        }

        if (crearMovimientoDto.a_remplazar < 0) {
          throw new BadRequestException('a_remplazar no puede ser negativo');
        }

        aRemplazar = crearMovimientoDto.a_remplazar;
        stockNuevo = aRemplazar;
        cantidad = aRemplazar - stockAnterior;
      } else {
        throw new BadRequestException('Tipo de movimiento inválido');
      }

      sku.stock_actual = stockNuevo;
      await skuRepo.save(sku);

      const movimiento = movimientoRepo.create({
        idsku: sku.idsku,
        idusuario,
        tipo: crearMovimientoDto.tipo,
        cantidad,
        fecha: new Date(),
        motivo: crearMovimientoDto.motivo,
        a_remplazar: aRemplazar,
      });

      const guardado = await movimientoRepo.save(movimiento);

      const conUsuario = await movimientoRepo.findOne({
        where: { idmovimiento: guardado.idmovimiento },
        relations: { usuario: true },
      });

      return {
        message:
          crearMovimientoDto.tipo === TIPO_ENTRADA
            ? 'Entrada registrada'
            : 'Ajuste registrado',
        data: {
          idmovimiento: guardado.idmovimiento,
          idsku: sku.idsku,
          sku: sku.sku,
          idusuario,
          usuario: conUsuario
            ? `${conUsuario.usuario.nombre} ${conUsuario.usuario.apellido}`
            : '',
          tipo: guardado.tipo,
          tipo_nombre:
            guardado.tipo === TIPO_ENTRADA ? 'entrada' : 'ajuste',
          cantidad: guardado.cantidad,
          fecha: guardado.fecha,
          motivo: guardado.motivo,
          a_remplazar: guardado.a_remplazar,
          stock_anterior: stockAnterior,
          stock_resultante: stockNuevo,
          reponer: stockNuevo <= sku.stock_minimo,
        },
      };
    });
  }

  async listar(
    filtros: ListarMovimientoDto,
  ): Promise<ResultadoPaginado<MovimientoTablaItem>> {
    const {
      pagina,
      limite,
      skip,
      busqueda,
      ordenarPor,
      direccion,
      idsku,
      tipo,
    } = filtros;

    const qb = this.movimientoRepository
      .createQueryBuilder('movimiento')
      .leftJoinAndSelect('movimiento.sku', 'sku')
      .leftJoinAndSelect('movimiento.usuario', 'usuario');

    if (idsku) {
      qb.andWhere('movimiento.idsku = :idsku', { idsku });
    }

    if (tipo) {
      qb.andWhere('movimiento.tipo = :tipo', { tipo });
    }

    if (busqueda?.trim()) {
      const term = `%${busqueda.trim()}%`;
      qb.andWhere(
        `(movimiento.motivo ILIKE :term
          OR sku.sku ILIKE :term
          OR usuario.username ILIKE :term
          OR usuario.nombre ILIKE :term
          OR usuario.apellido ILIKE :term)`,
        { term },
      );
    }

    const columnasOrdenables = [
      'idmovimiento',
      'tipo',
      'cantidad',
      'fecha',
      'motivo',
    ] as const;

    const columnaOrden = columnasOrdenables.includes(
      ordenarPor as (typeof columnasOrdenables)[number],
    )
      ? (ordenarPor as (typeof columnasOrdenables)[number])
      : 'fecha';

    const orden = ordenarPor ? direccion : 'DESC';

    qb.orderBy(`movimiento.${columnaOrden}`, orden).skip(skip).take(limite);

    const [filas, total] = await qb.getManyAndCount();

    const items: MovimientoTablaItem[] = filas.map((movimiento, indice) => ({
      numero: skip + indice + 1,
      idmovimiento: movimiento.idmovimiento,
      idsku: movimiento.idsku,
      sku: movimiento.sku?.sku ?? '',
      idusuario: movimiento.idusuario,
      usuario: movimiento.usuario
        ? `${movimiento.usuario.nombre} ${movimiento.usuario.apellido}`
        : '',
      tipo: movimiento.tipo,
      tipo_nombre: movimiento.tipo === TIPO_ENTRADA ? 'entrada' : 'ajuste',
      cantidad: movimiento.cantidad,
      fecha: movimiento.fecha,
      motivo: movimiento.motivo,
      a_remplazar: movimiento.a_remplazar,
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }
}
