import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioGrupo } from './entity/usuario-grupo.entity';

@Injectable()
export class UsuarioGrupoService {
  constructor(
    @InjectRepository(UsuarioGrupo)
    private readonly usuarioGrupoRepository: Repository<UsuarioGrupo>,
  ) {}
}
