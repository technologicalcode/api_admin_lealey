import { Controller } from '@nestjs/common';
import { UbigeoService } from './ubigeo.service';

@Controller('ubigeo')
export class UbigeoController {
  constructor(private readonly ubigeoService: UbigeoService) {}
}
