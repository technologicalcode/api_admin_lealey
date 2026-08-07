import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Departamento } from '../departamento/entity/departamento.entity';
import { Ubigeo } from './entity/ubigeo.entity';

@Injectable()
export class UbigeoService {
  constructor(
    @InjectRepository(Ubigeo)
    private readonly ubigeoRepository: Repository<Ubigeo>,
    @InjectRepository(Departamento)
    private readonly departamentoRepository: Repository<Departamento>,
  ) {}

  async listarDepartamentos() {
    const filas = await this.departamentoRepository.find({
      order: { descripcion: 'ASC' },
      select: { id_dpto: true, descripcion: true },
    });

    return {
      message: 'Departamentos',
      data: filas.map((d) => ({
        id_dpto: d.id_dpto,
        descripcion: d.descripcion,
      })),
    };
  }

  async listarProvincias(id_dpto: number) {
    await this.validarDepartamento(id_dpto);

    const filas = await this.ubigeoRepository
      .createQueryBuilder('ubigeo')
      .innerJoin('ubigeo.provincia', 'provincia')
      .select('provincia.id_prov', 'id_prov')
      .addSelect('provincia.descripcion', 'descripcion')
      .where('ubigeo.id_dpto = :id_dpto', { id_dpto })
      .groupBy('provincia.id_prov')
      .addGroupBy('provincia.descripcion')
      .orderBy('provincia.descripcion', 'ASC')
      .getRawMany<{ id_prov: number; descripcion: string }>();

    return {
      message: 'Provincias',
      data: filas.map((p) => ({
        id_prov: Number(p.id_prov),
        descripcion: p.descripcion,
      })),
    };
  }

  async listarDistritos(id_dpto: number, id_prov: number) {
    await this.validarDepartamento(id_dpto);

    const filas = await this.ubigeoRepository
      .createQueryBuilder('ubigeo')
      .innerJoin('ubigeo.distrito', 'distrito')
      .select('ubigeo.id_ubigeo', 'id_ubigeo')
      .addSelect('distrito.id_dtto', 'id_dtto')
      .addSelect('distrito.descripcion', 'descripcion')
      .where('ubigeo.id_dpto = :id_dpto', { id_dpto })
      .andWhere('ubigeo.id_prov = :id_prov', { id_prov })
      .orderBy('distrito.descripcion', 'ASC')
      .getRawMany<{
        id_ubigeo: number;
        id_dtto: number;
        descripcion: string;
      }>();

    return {
      message: 'Distritos',
      data: filas.map((d) => ({
        id_ubigeo: Number(d.id_ubigeo),
        id_dtto: Number(d.id_dtto),
        descripcion: d.descripcion,
      })),
    };
  }

  private async validarDepartamento(id_dpto: number) {
    const departamento = await this.departamentoRepository.findOneBy({
      id_dpto,
    });

    if (!departamento) {
      throw new NotFoundException('Departamento no encontrado');
    }
  }
}
