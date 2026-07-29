import { Controller } from '@nestjs/common';
import { UsuarioGrupoService } from './usuario-grupo.service';

@Controller('usuario-grupo')
export class UsuarioGrupoController {
  constructor(private readonly usuarioGrupoService: UsuarioGrupoService) {}
}
