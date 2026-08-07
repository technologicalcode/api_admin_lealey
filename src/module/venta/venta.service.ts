import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { Cliente } from '../cliente/entity/cliente.entity';
import { DetalleVenta } from '../detalle-venta/entity/detalle-venta.entity';
import { Empresa } from '../empresa/entity/empresa.entity';
import { Modelo } from '../modelo/entity/modelo.entity';
import { Sku } from '../sku/entity/sku.entity';
import { CrearVentaDto } from './dto/crear-venta.dto';
import { ListarVentaDto } from './dto/listar-venta.dto';
import { Venta } from './entity/venta.entity';
import {
  VentaDetalle,
  VentaTablaItem,
} from './interfaces/venta.interface';

@Injectable()
export class VentaService {
  constructor(
    @InjectRepository(Venta)
    private readonly ventaRepository: Repository<Venta>,
    private readonly dataSource: DataSource,
  ) {}

  async crear(crearVentaDto: CrearVentaDto, idusuario: number) {
    return this.dataSource.transaction(async (manager) => {
      const clienteRepo = manager.getRepository(Cliente);
      const empresaRepo = manager.getRepository(Empresa);
      const skuRepo = manager.getRepository(Sku);
      const modeloRepo = manager.getRepository(Modelo);
      const ventaRepo = manager.getRepository(Venta);
      const detalleRepo = manager.getRepository(DetalleVenta);

      const cliente = await clienteRepo.findOneBy({
        idcliente: crearVentaDto.id_cliente,
      });
      if (!cliente) {
        throw new NotFoundException('Cliente no encontrado');
      }
      if (!cliente.activo) {
        throw new BadRequestException(
          'El cliente está inactivo y no se puede registrar una venta',
        );
      }

      const empresa = await empresaRepo.findOneBy({
        id_empresa: crearVentaDto.id_empresa,
      });
      if (!empresa) {
        throw new NotFoundException('Empresa no encontrada');
      }

      // Consolidar cantidades por SKU (si repite el mismo idsku en el body)
      const cantidadesPorSku = new Map<number, number>();
      for (const item of crearVentaDto.detalles) {
        cantidadesPorSku.set(
          item.idsku,
          (cantidadesPorSku.get(item.idsku) ?? 0) + item.cantidad,
        );
      }

      const lineas: Array<{
        sku: Sku;
        cantidad: number;
        precio_unit: number;
        precio_unit_igv: number;
        total_detalle: number;
      }> = [];

      let totalVenta = 0;

      for (const [idsku, cantidad] of cantidadesPorSku) {
        const sku = await skuRepo.findOne({
          where: { idsku },
          lock: { mode: 'pessimistic_write' },
        });

        if (!sku) {
          throw new NotFoundException(`SKU ${idsku} no encontrado`);
        }

        if (!sku.activo) {
          throw new BadRequestException(
            `El SKU ${sku.sku} está inactivo y no se puede vender`,
          );
        }

        const modelo = await modeloRepo.findOneBy({ idmodelo: sku.idmodelo });

        if (!modelo) {
          throw new BadRequestException(
            `El SKU ${sku.sku} no tiene modelo asociado`,
          );
        }

        if (sku.stock_actual < cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para ${sku.sku}. Disponible: ${sku.stock_actual}, solicitado: ${cantidad}`,
          );
        }

        const precio_unit = Number(modelo.precio);
        const precio_unit_igv = Number(modelo.precio_igv);
        const total_detalle = Number((cantidad * precio_unit).toFixed(2));

        sku.stock_actual -= cantidad;
        await skuRepo.save(sku);

        lineas.push({
          sku,
          cantidad,
          precio_unit,
          precio_unit_igv,
          total_detalle,
        });
        totalVenta += total_detalle;
      }

      const venta = ventaRepo.create({
        id_cliente: cliente.idcliente,
        id_empresa: empresa.id_empresa,
        idusuario,
        fecha: new Date(),
        total: Number(totalVenta.toFixed(2)),
      });

      const ventaGuardada = await ventaRepo.save(venta);

      const detalles = lineas.map((linea) =>
        detalleRepo.create({
          id_venta: ventaGuardada.id_venta,
          idsku: linea.sku.idsku,
          cantidad: linea.cantidad,
          precio_unit: linea.precio_unit,
          precio_unit_igv: linea.precio_unit_igv,
          total_detalle: linea.total_detalle,
        }),
      );

      await detalleRepo.save(detalles);

      return {
        message: 'Venta registrada',
        data: await this.cargarDetalle(ventaGuardada.id_venta, manager),
      };
    });
  }

  async listar(
    filtros: ListarVentaDto,
  ): Promise<ResultadoPaginado<VentaTablaItem>> {
    const {
      pagina,
      limite,
      skip,
      busqueda,
      ordenarPor,
      direccion,
      id_cliente,
      id_empresa,
    } = filtros;

    const qb = this.ventaRepository
      .createQueryBuilder('venta')
      .leftJoinAndSelect('venta.cliente', 'cliente')
      .leftJoinAndSelect('venta.empresa', 'empresa')
      .leftJoinAndSelect('venta.usuario', 'usuario')
      .leftJoinAndSelect('venta.detalles', 'detalles');

    if (id_cliente) {
      qb.andWhere('venta.id_cliente = :id_cliente', { id_cliente });
    }

    if (id_empresa) {
      qb.andWhere('venta.id_empresa = :id_empresa', { id_empresa });
    }

    if (busqueda?.trim()) {
      const term = `%${busqueda.trim()}%`;
      qb.andWhere(
        `(cliente.nombre ILIKE :term
          OR cliente.apellido ILIKE :term
          OR cliente.num_doc ILIKE :term
          OR empresa.razon_social ILIKE :term
          OR empresa.ruc ILIKE :term
          OR usuario.username ILIKE :term)`,
        { term },
      );
    }

    const columnasOrdenables = ['id_venta', 'fecha', 'total'] as const;
    const columnaOrden = columnasOrdenables.includes(
      ordenarPor as (typeof columnasOrdenables)[number],
    )
      ? (ordenarPor as (typeof columnasOrdenables)[number])
      : 'fecha';

    const orden = ordenarPor ? direccion : 'DESC';

    qb.orderBy(`venta.${columnaOrden}`, orden).skip(skip).take(limite);

    const [filas, total] = await qb.getManyAndCount();

    const items: VentaTablaItem[] = filas.map((venta, indice) => ({
      numero: skip + indice + 1,
      id_venta: venta.id_venta,
      fecha: venta.fecha,
      id_cliente: venta.id_cliente,
      cliente: `${venta.cliente?.nombre ?? ''} ${venta.cliente?.apellido ?? ''}`.trim(),
      id_empresa: venta.id_empresa,
      empresa: venta.empresa?.razon_social ?? '',
      idusuario: venta.idusuario,
      usuario: venta.usuario
        ? `${venta.usuario.nombre} ${venta.usuario.apellido}`
        : '',
      total: Number(venta.total),
      items: venta.detalles?.length ?? 0,
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async detalle(id_venta: number): Promise<{
    message: string;
    data: VentaDetalle;
  }> {
    const data = await this.cargarDetalle(id_venta);
    return {
      message: 'Detalle de venta',
      data,
    };
  }

  private async cargarDetalle(
    id_venta: number,
    manager?: EntityManager,
  ): Promise<VentaDetalle> {
    const repo = manager
      ? manager.getRepository(Venta)
      : this.ventaRepository;

    const venta = await repo.findOne({
      where: { id_venta },
      relations: {
        cliente: true,
        empresa: true,
        usuario: true,
        detalles: { sku: true },
      },
    });

    if (!venta) {
      throw new NotFoundException('Venta no encontrada');
    }

    return {
      id_venta: venta.id_venta,
      fecha: venta.fecha,
      id_cliente: venta.id_cliente,
      cliente: `${venta.cliente?.nombre ?? ''} ${venta.cliente?.apellido ?? ''}`.trim(),
      id_empresa: venta.id_empresa,
      empresa: venta.empresa?.razon_social ?? '',
      idusuario: venta.idusuario,
      usuario: venta.usuario
        ? `${venta.usuario.nombre} ${venta.usuario.apellido}`
        : '',
      total: Number(venta.total),
      detalles: (venta.detalles ?? []).map((d) => ({
        iddetalleventa: d.iddetalleventa,
        idsku: d.idsku,
        sku: d.sku?.sku ?? '',
        cantidad: d.cantidad,
        precio_unit: Number(d.precio_unit),
        precio_unit_igv: Number(d.precio_unit_igv),
        total_detalle: Number(d.total_detalle),
      })),
    };
  }
}
