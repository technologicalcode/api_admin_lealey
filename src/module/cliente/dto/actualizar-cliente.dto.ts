import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class ActualizarClienteDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  num_doc?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  apellido?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  direccion?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  id_ubigeo?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
