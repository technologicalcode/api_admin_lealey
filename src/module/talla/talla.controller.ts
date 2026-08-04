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
import { PaginacionDto } from '../../core/dto/paginacion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActualizarTallaDto } from './dto/actualizar-talla.dto';
import { CambiarEstadoTallaDto } from './dto/cambiar-estado-talla.dto';
import { CrearTallaDto } from './dto/crear-talla.dto';
import { TallaService } from './talla.service';

@Controller('talla')
@UseGuards(JwtAuthGuard)
export class TallaController {
  constructor(private readonly tallaService: TallaService) {}

  @Post()
  crear(@Body() crearTallaDto: CrearTallaDto) {
    return this.tallaService.crear(crearTallaDto);
  }

  @Get()
  listar(@Query() paginacion: PaginacionDto) {
    return this.tallaService.listar(paginacion);
  }

  @Put(':idtalla')
  actualizar(
    @Param('idtalla', ParseIntPipe) idtalla: number,
    @Body() actualizarTallaDto: ActualizarTallaDto,
  ) {
    return this.tallaService.actualizar(idtalla, actualizarTallaDto);
  }

  @Patch(':idtalla/estado')
  cambiarEstado(
    @Param('idtalla', ParseIntPipe) idtalla: number,
    @Body() cambiarEstadoDto: CambiarEstadoTallaDto,
  ) {
    return this.tallaService.cambiarEstado(idtalla, cambiarEstadoDto);
  }
}
