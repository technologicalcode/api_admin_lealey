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
import { ActualizarEstampadoDto } from './dto/actualizar-estampado.dto';
import { CambiarEstadoEstampadoDto } from './dto/cambiar-estado-estampado.dto';
import { CrearEstampadoDto } from './dto/crear-estampado.dto';
import { EstampadoService } from './estampado.service';

@Controller('estampado')
@UseGuards(JwtAuthGuard)
export class EstampadoController {
  constructor(private readonly estampadoService: EstampadoService) {}

  @Post()
  crear(@Body() crearEstampadoDto: CrearEstampadoDto) {
    return this.estampadoService.crear(crearEstampadoDto);
  }

  @Get()
  listar(@Query() paginacion: PaginacionDto) {
    return this.estampadoService.listar(paginacion);
  }

  @Put(':idestampado')
  actualizar(
    @Param('idestampado', ParseIntPipe) idestampado: number,
    @Body() actualizarEstampadoDto: ActualizarEstampadoDto,
  ) {
    return this.estampadoService.actualizar(
      idestampado,
      actualizarEstampadoDto,
    );
  }

  @Patch(':idestampado/estado')
  cambiarEstado(
    @Param('idestampado', ParseIntPipe) idestampado: number,
    @Body() cambiarEstadoDto: CambiarEstadoEstampadoDto,
  ) {
    return this.estampadoService.cambiarEstado(
      idestampado,
      cambiarEstadoDto,
    );
  }
}
