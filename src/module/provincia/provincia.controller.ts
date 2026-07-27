import { Controller } from '@nestjs/common';
import { ProvinciaService } from './provincia.service';

@Controller('provincia')
export class ProvinciaController {
  constructor(private readonly provinciaService: ProvinciaService) {}
}
