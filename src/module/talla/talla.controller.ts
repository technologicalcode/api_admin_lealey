import { Controller } from '@nestjs/common';
import { TallaService } from './talla.service';

@Controller('talla')
export class TallaController {
  constructor(private readonly tallaService: TallaService) {}
}
