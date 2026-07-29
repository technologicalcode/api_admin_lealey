import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GrupoPermiso } from './entity/grupo-permiso.entity';

@Injectable()
export class GrupoPermisoService {
  constructor(
    @InjectRepository(GrupoPermiso)
    private readonly grupoPermisoRepository: Repository<GrupoPermiso>,
  ) {}
}
