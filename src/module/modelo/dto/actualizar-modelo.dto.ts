import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class ActualizarModeloDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  descripcion?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  abreviatura?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idcategoria?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio_igv?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
