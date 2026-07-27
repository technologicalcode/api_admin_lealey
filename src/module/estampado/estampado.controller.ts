import { Controller } from '@nestjs/common';
import { EstampadoService } from './estampado.service';

@Controller('estampado')
export class EstampadoController {
  constructor(private readonly estampadoService: EstampadoService) {}
}
