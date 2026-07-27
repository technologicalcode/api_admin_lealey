import { Controller } from '@nestjs/common';
import { ModeloService } from './modelo.service';

@Controller('modelo')
export class ModeloController {
  constructor(private readonly modeloService: ModeloService) {}
}
