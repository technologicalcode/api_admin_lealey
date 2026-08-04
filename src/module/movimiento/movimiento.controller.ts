import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { UserId } from '../../core/decorators/user-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CrearMovimientoDto } from './dto/crear-movimiento.dto';
import { ListarMovimientoDto } from './dto/listar-movimiento.dto';
import { MovimientoService } from './movimiento.service';

@Controller('movimiento')
@UseGuards(JwtAuthGuard)
export class MovimientoController {
  constructor(private readonly movimientoService: MovimientoService) {}

  @Post()
  crear(
    @Body() crearMovimientoDto: CrearMovimientoDto,
    @UserId() idusuario: number,
  ) {
    return this.movimientoService.crear(crearMovimientoDto, idusuario);
  }

  @Get()
  listar(@Query() listarMovimientoDto: ListarMovimientoDto) {
    return this.movimientoService.listar(listarMovimientoDto);
  }
}
