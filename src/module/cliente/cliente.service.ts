import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { PaginacionDto } from '../../core/dto/paginacion.dto';
import {
  ResultadoPaginado,
  crearResultadoPaginado,
} from '../../core/interfaces/resultado-paginado.interface';
import { Ubigeo } from '../ubigeo/entity/ubigeo.entity';
import { ActualizarClienteDto } from './dto/actualizar-cliente.dto';
import { BuscarClienteDto } from './dto/buscar-cliente.dto';
import { CambiarEstadoClienteDto } from './dto/cambiar-estado-cliente.dto';
import { CrearClienteDto } from './dto/crear-cliente.dto';
import { Cliente } from './entity/cliente.entity';
import {
  ClienteDetalle,
  ClienteTablaItem,
} from './interfaces/cliente-tabla-item.interface';

const COLUMNAS_ORDENABLES = [
  'idcliente',
  'num_doc',
  'nombre',
  'apellido',
  'direccion',
  'activo',
] as const;

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Ubigeo)
    private readonly ubigeoRepository: Repository<Ubigeo>,
  ) {}

  async crear(crearClienteDto: CrearClienteDto) {
    await this.validarNumDocDisponible(crearClienteDto.num_doc);
    await this.validarUbigeo(crearClienteDto.id_ubigeo);

    const cliente = this.clienteRepository.create({
      num_doc: crearClienteDto.num_doc.trim(),
      nombre: crearClienteDto.nombre.trim(),
      apellido: crearClienteDto.apellido.trim(),
      direccion: crearClienteDto.direccion.trim(),
      id_ubigeo: crearClienteDto.id_ubigeo,
      activo: crearClienteDto.activo ?? true,
    });

    const guardado = await this.clienteRepository.save(cliente);

    return {
      message: 'Cliente creado',
      data: await this.mapearDetalle(guardado.idcliente),
    };
  }

  async actualizar(
    idcliente: number,
    actualizarClienteDto: ActualizarClienteDto,
  ) {
    const cliente = await this.clienteRepository.findOneBy({ idcliente });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    if (
      actualizarClienteDto.num_doc !== undefined &&
      actualizarClienteDto.num_doc.trim() !== cliente.num_doc
    ) {
      await this.validarNumDocDisponible(
        actualizarClienteDto.num_doc,
        idcliente,
      );
    }

    if (actualizarClienteDto.id_ubigeo !== undefined) {
      await this.validarUbigeo(actualizarClienteDto.id_ubigeo);
    }

    this.clienteRepository.merge(cliente, {
      ...actualizarClienteDto,
      num_doc: actualizarClienteDto.num_doc?.trim(),
      nombre: actualizarClienteDto.nombre?.trim(),
      apellido: actualizarClienteDto.apellido?.trim(),
      direccion: actualizarClienteDto.direccion?.trim(),
    });

    await this.clienteRepository.save(cliente);

    return {
      message: 'Cliente actualizado',
      data: await this.mapearDetalle(idcliente),
    };
  }

  async listar(
    paginacion: PaginacionDto,
  ): Promise<ResultadoPaginado<ClienteTablaItem>> {
    const { pagina, limite, skip, busqueda, ordenarPor, direccion } =
      paginacion;

    const qb = this.clienteRepository
      .createQueryBuilder('cliente')
      .leftJoinAndSelect('cliente.ubigeo', 'ubigeo')
      .leftJoinAndSelect('ubigeo.departamento', 'departamento')
      .leftJoinAndSelect('ubigeo.provincia', 'provincia')
      .leftJoinAndSelect('ubigeo.distrito', 'distrito');

    if (busqueda?.trim()) {
      const term = `%${busqueda.trim()}%`;
      qb.andWhere(
        `(cliente.num_doc ILIKE :term
          OR cliente.nombre ILIKE :term
          OR cliente.apellido ILIKE :term
          OR cliente.direccion ILIKE :term
          OR CONCAT(cliente.nombre, ' ', cliente.apellido) ILIKE :term)`,
        { term },
      );
    }

    const columnaOrden = COLUMNAS_ORDENABLES.includes(
      ordenarPor as (typeof COLUMNAS_ORDENABLES)[number],
    )
      ? (ordenarPor as (typeof COLUMNAS_ORDENABLES)[number])
      : 'idcliente';

    qb.orderBy(`cliente.${columnaOrden}`, direccion)
      .skip(skip)
      .take(limite);

    const [filas, total] = await qb.getManyAndCount();

    const items: ClienteTablaItem[] = filas.map((cliente, indice) => ({
      numero: skip + indice + 1,
      ...this.aDetalle(cliente),
    }));

    return crearResultadoPaginado(items, total, pagina, limite);
  }

  async buscar(buscarClienteDto: BuscarClienteDto) {
    const term = `%${buscarClienteDto.q.trim()}%`;

    const filas = await this.clienteRepository
      .createQueryBuilder('cliente')
      .where('cliente.activo = :activo', { activo: true })
      .andWhere(
        `(cliente.num_doc ILIKE :term
          OR cliente.nombre ILIKE :term
          OR cliente.apellido ILIKE :term
          OR CONCAT(cliente.nombre, ' ', cliente.apellido) ILIKE :term)`,
        { term },
      )
      .orderBy('cliente.nombre', 'ASC')
      .addOrderBy('cliente.apellido', 'ASC')
      .take(buscarClienteDto.limite)
      .getMany();

    return {
      message: 'Clientes encontrados',
      data: filas.map((c) => ({
        idcliente: c.idcliente,
        num_doc: c.num_doc,
        nombre: c.nombre,
        apellido: c.apellido,
        nombre_completo: `${c.nombre} ${c.apellido}`.trim(),
      })),
    };
  }

  async obtener(idcliente: number) {
    return {
      message: 'Cliente',
      data: await this.mapearDetalle(idcliente),
    };
  }

  async cambiarEstado(
    idcliente: number,
    cambiarEstadoDto: CambiarEstadoClienteDto,
  ) {
    const cliente = await this.clienteRepository.findOneBy({ idcliente });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    cliente.activo = cambiarEstadoDto.activo;
    await this.clienteRepository.save(cliente);

    return {
      message: cliente.activo ? 'Cliente activado' : 'Cliente desactivado',
      data: await this.mapearDetalle(idcliente),
    };
  }

  private async mapearDetalle(idcliente: number): Promise<ClienteDetalle> {
    const cliente = await this.clienteRepository.findOne({
      where: { idcliente },
      relations: {
        ubigeo: {
          departamento: true,
          provincia: true,
          distrito: true,
        },
      },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return this.aDetalle(cliente);
  }

  private aDetalle(cliente: Cliente): ClienteDetalle {
    return {
      idcliente: cliente.idcliente,
      num_doc: cliente.num_doc,
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      nombre_completo: `${cliente.nombre} ${cliente.apellido}`.trim(),
      direccion: cliente.direccion,
      id_ubigeo: cliente.id_ubigeo,
      departamento: cliente.ubigeo?.departamento?.descripcion ?? '',
      provincia: cliente.ubigeo?.provincia?.descripcion ?? '',
      distrito: cliente.ubigeo?.distrito?.descripcion ?? '',
      activo: cliente.activo,
    };
  }

  private async validarNumDocDisponible(
    numDoc: string,
    idclienteExcluido?: number,
  ) {
    const existente = await this.clienteRepository.findOne({
      where: idclienteExcluido
        ? { num_doc: numDoc.trim(), idcliente: Not(idclienteExcluido) }
        : { num_doc: numDoc.trim() },
    });

    if (existente) {
      throw new ConflictException(
        'Ya existe un cliente con ese número de documento',
      );
    }
  }

  private async validarUbigeo(id_ubigeo: number) {
    const ubigeo = await this.ubigeoRepository.findOneBy({ id_ubigeo });

    if (!ubigeo) {
      throw new NotFoundException('Ubigeo no encontrado');
    }
  }
}
