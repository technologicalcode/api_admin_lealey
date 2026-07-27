import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estampado } from './entity/estampado.entity';

@Injectable()
export class EstampadoService {
  constructor(
    @InjectRepository(Estampado)
    private readonly estampadoRepository: Repository<Estampado>,
  ) {}
}
