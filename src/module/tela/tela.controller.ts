import { Controller } from '@nestjs/common';
import { TelaService } from './tela.service';

@Controller('tela')
export class TelaController {
  constructor(private readonly telaService: TelaService) {}
}
