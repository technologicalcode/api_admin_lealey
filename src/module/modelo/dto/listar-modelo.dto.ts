import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive } from 'class-validator';
import { PaginacionDto } from '../../../core/dto/paginacion.dto';

export class ListarModeloDto extends PaginacionDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idcategoria?: number;
}
