import { Controller } from '@nestjs/common';
import { DistritoService } from './distrito.service';

@Controller('distrito')
export class DistritoController {
  constructor(private readonly distritoService: DistritoService) {}
}
