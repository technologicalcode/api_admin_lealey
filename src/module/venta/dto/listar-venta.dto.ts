import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive } from 'class-validator';
import { PaginacionDto } from '../../../core/dto/paginacion.dto';

export class ListarVentaDto extends PaginacionDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  id_cliente?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  id_empresa?: number;
}
