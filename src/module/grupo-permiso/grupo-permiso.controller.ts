import { Controller } from '@nestjs/common';
import { GrupoPermisoService } from './grupo-permiso.service';

@Controller('grupo-permiso')
export class GrupoPermisoController {
  constructor(private readonly grupoPermisoService: GrupoPermisoService) {}
}
