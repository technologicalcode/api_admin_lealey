import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entity/usuario.entity';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  findByUsername(username: string) {
    return this.usuarioRepository.findOne({
      where: { username },
      relations: { usuarioGrupos: { grupo: true } },
    });
  }

  findById(idusuario: number) {
    return this.usuarioRepository.findOne({
      where: { idusuario },
      relations: { usuarioGrupos: { grupo: true } },
    });
  }
}
