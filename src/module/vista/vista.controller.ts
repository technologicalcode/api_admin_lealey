import { Controller } from '@nestjs/common';
import { VistaService } from './vista.service';

@Controller('vista')
export class VistaController {
  constructor(private readonly vistaService: VistaService) {}
}
