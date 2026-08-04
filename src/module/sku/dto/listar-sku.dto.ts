import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsPositive } from 'class-validator';
import { PaginacionDto } from '../../../core/dto/paginacion.dto';

export class ListarSkuDto extends PaginacionDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idmodelo?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idtalla?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idtela?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idestampado?: number;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  reponer?: boolean;
}
