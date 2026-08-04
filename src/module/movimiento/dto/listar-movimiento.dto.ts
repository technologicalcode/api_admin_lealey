import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsPositive } from 'class-validator';
import { PaginacionDto } from '../../../core/dto/paginacion.dto';

export class ListarMovimientoDto extends PaginacionDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idsku?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsIn([1, 2])
  tipo?: number;
}
