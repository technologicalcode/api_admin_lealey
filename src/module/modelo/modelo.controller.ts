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
import { ActualizarModeloDto } from './dto/actualizar-modelo.dto';
import { CambiarEstadoModeloDto } from './dto/cambiar-estado-modelo.dto';
import { CrearModeloDto } from './dto/crear-modelo.dto';
import { ListarModeloDto } from './dto/listar-modelo.dto';
import { ModeloService } from './modelo.service';

@Controller('modelo')
@UseGuards(JwtAuthGuard)
export class ModeloController {
  constructor(private readonly modeloService: ModeloService) {}

  @Post()
  crear(@Body() crearModeloDto: CrearModeloDto) {
    return this.modeloService.crear(crearModeloDto);
  }

  @Get()
  listar(@Query() listarModeloDto: ListarModeloDto) {
    return this.modeloService.listar(listarModeloDto);
  }

  @Put(':idmodelo')
  actualizar(
    @Param('idmodelo', ParseIntPipe) idmodelo: number,
    @Body() actualizarModeloDto: ActualizarModeloDto,
  ) {
    return this.modeloService.actualizar(idmodelo, actualizarModeloDto);
  }

  @Patch(':idmodelo/estado')
  cambiarEstado(
    @Param('idmodelo', ParseIntPipe) idmodelo: number,
    @Body() cambiarEstadoDto: CambiarEstadoModeloDto,
  ) {
    return this.modeloService.cambiarEstado(idmodelo, cambiarEstadoDto);
  }
}
