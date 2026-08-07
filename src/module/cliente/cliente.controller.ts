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
import { ClienteService } from './cliente.service';
import { ActualizarClienteDto } from './dto/actualizar-cliente.dto';
import { BuscarClienteDto } from './dto/buscar-cliente.dto';
import { CambiarEstadoClienteDto } from './dto/cambiar-estado-cliente.dto';
import { CrearClienteDto } from './dto/crear-cliente.dto';

@Controller('cliente')
@UseGuards(JwtAuthGuard)
export class ClienteController {
  constructor(private readonly clienteService: ClienteService) {}

  @Post()
  crear(@Body() crearClienteDto: CrearClienteDto) {
    return this.clienteService.crear(crearClienteDto);
  }

  @Get()
  listar(@Query() paginacion: PaginacionDto) {
    return this.clienteService.listar(paginacion);
  }

  @Get('buscar')
  buscar(@Query() buscarClienteDto: BuscarClienteDto) {
    return this.clienteService.buscar(buscarClienteDto);
  }

  @Get(':idcliente')
  obtener(@Param('idcliente', ParseIntPipe) idcliente: number) {
    return this.clienteService.obtener(idcliente);
  }

  @Put(':idcliente')
  actualizar(
    @Param('idcliente', ParseIntPipe) idcliente: number,
    @Body() actualizarClienteDto: ActualizarClienteDto,
  ) {
    return this.clienteService.actualizar(idcliente, actualizarClienteDto);
  }

  @Patch(':idcliente/estado')
  cambiarEstado(
    @Param('idcliente', ParseIntPipe) idcliente: number,
    @Body() cambiarEstadoDto: CambiarEstadoClienteDto,
  ) {
    return this.clienteService.cambiarEstado(idcliente, cambiarEstadoDto);
  }
}
