import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsPositive,
  Min,
  ValidateIf,
} from 'class-validator';

export class ActualizarSkuDto {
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

  /** Enviar null para quitar el estampado */
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idestampado?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock_minimo?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
