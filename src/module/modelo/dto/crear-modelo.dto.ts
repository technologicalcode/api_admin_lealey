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

export class CrearModeloDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  descripcion: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  abreviatura: string;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idcategoria: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio_igv: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
