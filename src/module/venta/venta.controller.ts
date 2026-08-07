import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserId } from '../../core/decorators/user-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CrearVentaDto } from './dto/crear-venta.dto';
import { ListarVentaDto } from './dto/listar-venta.dto';
import { VentaService } from './venta.service';

@Controller('venta')
@UseGuards(JwtAuthGuard)
export class VentaController {
  constructor(private readonly ventaService: VentaService) {}

  @Post()
  crear(
    @Body() crearVentaDto: CrearVentaDto,
    @UserId() idusuario: number,
  ) {
    return this.ventaService.crear(crearVentaDto, idusuario);
  }

  @Get()
  listar(@Query() listarVentaDto: ListarVentaDto) {
    return this.ventaService.listar(listarVentaDto);
  }

  @Get(':id_venta')
  detalle(@Param('id_venta', ParseIntPipe) id_venta: number) {
    return this.ventaService.detalle(id_venta);
  }
}
