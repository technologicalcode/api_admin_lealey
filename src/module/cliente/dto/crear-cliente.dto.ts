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

export class CrearClienteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  num_doc: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  apellido: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  direccion: string;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  id_ubigeo: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
