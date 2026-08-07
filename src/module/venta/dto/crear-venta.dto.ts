import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';

export class DetalleVentaItemDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idsku: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  cantidad: number;
}

export class CrearVentaDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  id_cliente: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  id_empresa: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DetalleVentaItemDto)
  detalles: DetalleVentaItemDto[];
}
