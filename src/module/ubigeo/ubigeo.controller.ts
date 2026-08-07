import {
  Controller,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UbigeoService } from './ubigeo.service';

@Controller('ubigeo')
@UseGuards(JwtAuthGuard)
export class UbigeoController {
  constructor(private readonly ubigeoService: UbigeoService) {}

  @Get('departamentos')
  listarDepartamentos() {
    return this.ubigeoService.listarDepartamentos();
  }

  @Get('provincias')
  listarProvincias(@Query('id_dpto', ParseIntPipe) id_dpto: number) {
    return this.ubigeoService.listarProvincias(id_dpto);
  }

  @Get('distritos')
  listarDistritos(
    @Query('id_dpto', ParseIntPipe) id_dpto: number,
    @Query('id_prov', ParseIntPipe) id_prov: number,
  ) {
    return this.ubigeoService.listarDistritos(id_dpto, id_prov);
  }
}
