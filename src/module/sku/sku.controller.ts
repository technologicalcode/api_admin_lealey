import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActualizarSkuDto } from './dto/actualizar-sku.dto';
import { CambiarEstadoSkuDto } from './dto/cambiar-estado-sku.dto';
import { CrearSkuDto } from './dto/crear-sku.dto';
import { ListarSkuDto } from './dto/listar-sku.dto';
import { SkuService } from './sku.service';

@Controller('sku')
@UseGuards(JwtAuthGuard)
export class SkuController {
  constructor(private readonly skuService: SkuService) {}

  @Post()
  crear(@Body() crearSkuDto: CrearSkuDto) {
    return this.skuService.crear(crearSkuDto);
  }

  @Get()
  listar(@Query() listarSkuDto: ListarSkuDto) {
    return this.skuService.listar(listarSkuDto);
  }

  @Put(':idsku')
  actualizar(
    @Param('idsku', ParseIntPipe) idsku: number,
    @Body() actualizarSkuDto: ActualizarSkuDto,
  ) {
    return this.skuService.actualizar(idsku, actualizarSkuDto);
  }

  @Patch(':idsku/estado')
  cambiarEstado(
    @Param('idsku', ParseIntPipe) idsku: number,
    @Body() cambiarEstadoDto: CambiarEstadoSkuDto,
  ) {
    return this.skuService.cambiarEstado(idsku, cambiarEstadoDto);
  }
}
