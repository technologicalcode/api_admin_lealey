import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsPositive,
  Min,
} from 'class-validator';

export class CrearSkuDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idmodelo: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idtalla: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idtela: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idestampado?: number | null;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock_minimo: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
