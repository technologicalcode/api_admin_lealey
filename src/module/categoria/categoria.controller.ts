import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PaginacionDto } from '../../core/dto/paginacion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CategoriaService } from './categoria.service';
import { CambiarEstadoCategoriaDto } from './dto/cambiar-estado-categoria.dto';

@Controller('categoria')
@UseGuards(JwtAuthGuard)
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Get()
  listar(@Query() paginacion: PaginacionDto) {
    return this.categoriaService.listar(paginacion);
  }

  @Patch(':idcategoria/estado')
  cambiarEstado(
    @Param('idcategoria', ParseIntPipe) idcategoria: number,
    @Body() cambiarEstadoDto: CambiarEstadoCategoriaDto,
  ) {
    return this.categoriaService.cambiarEstado(idcategoria, cambiarEstadoDto);
  }
}
