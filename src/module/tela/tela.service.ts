import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tela } from './entity/tela.entity';

@Injectable()
export class TelaService {
  constructor(
    @InjectRepository(Tela)
    private readonly telaRepository: Repository<Tela>,
  ) {}
}
