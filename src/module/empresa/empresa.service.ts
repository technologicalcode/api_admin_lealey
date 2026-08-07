import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empresa } from './entity/empresa.entity';

export type EmpresaListItem = {
  id_empresa: number;
  ruc: string;
  razon_social: string;
};

@Injectable()
export class EmpresaService {
  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,
  ) {}

  async listar(busqueda?: string) {
    const qb = this.empresaRepository
      .createQueryBuilder('empresa')
      .orderBy('empresa.razon_social', 'ASC');

    if (busqueda?.trim()) {
      const term = `%${busqueda.trim()}%`;
      qb.andWhere(
        `(empresa.razon_social ILIKE :term OR empresa.ruc ILIKE :term)`,
        { term },
      );
    }

    const filas = await qb.take(200).getMany();

    const data: EmpresaListItem[] = filas.map((e) => ({
      id_empresa: e.id_empresa,
      ruc: e.ruc,
      razon_social: e.razon_social,
    }));

    return {
      message: 'Empresas',
      data,
    };
  }
}
