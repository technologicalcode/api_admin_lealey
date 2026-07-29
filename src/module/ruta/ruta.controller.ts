import { Controller } from '@nestjs/common';
import { RutaService } from './ruta.service';

@Controller('ruta')
export class RutaController {
  constructor(private readonly rutaService: RutaService) {}
}
