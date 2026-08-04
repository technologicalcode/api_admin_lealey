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
import { ActualizarTelaDto } from './dto/actualizar-tela.dto';
import { CambiarEstadoTelaDto } from './dto/cambiar-estado-tela.dto';
import { CrearTelaDto } from './dto/crear-tela.dto';
import { TelaService } from './tela.service';

@Controller('tela')
@UseGuards(JwtAuthGuard)
export class TelaController {
  constructor(private readonly telaService: TelaService) {}

  @Post()
  crear(@Body() crearTelaDto: CrearTelaDto) {
    return this.telaService.crear(crearTelaDto);
  }

  @Get()
  listar(@Query() paginacion: PaginacionDto) {
    return this.telaService.listar(paginacion);
  }

  @Put(':idtela')
  actualizar(
    @Param('idtela', ParseIntPipe) idtela: number,
    @Body() actualizarTelaDto: ActualizarTelaDto,
  ) {
    return this.telaService.actualizar(idtela, actualizarTelaDto);
  }

  @Patch(':idtela/estado')
  cambiarEstado(
    @Param('idtela', ParseIntPipe) idtela: number,
    @Body() cambiarEstadoDto: CambiarEstadoTelaDto,
  ) {
    return this.telaService.cambiarEstado(idtela, cambiarEstadoDto);
  }
}
