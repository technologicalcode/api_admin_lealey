import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vista } from './entity/vista.entity';

@Injectable()
export class VistaService {
  constructor(
    @InjectRepository(Vista)
    private readonly vistaRepository: Repository<Vista>,
  ) {}
}
