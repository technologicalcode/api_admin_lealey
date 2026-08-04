import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class CrearMovimientoDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idsku: number;

  /** 1 = entrada, 2 = ajuste */
  @Type(() => Number)
  @IsInt()
  @IsIn([1, 2])
  tipo: number;

  /**
   * tipo 1 (entrada): cantidad a sumar (> 0).
   * tipo 2 (ajuste): se calcula sola (a_remplazar − stock_actual); no enviar.
   */
  @ValidateIf((dto: CrearMovimientoDto) => dto.tipo === 1)
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  cantidad?: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  motivo: string;

  /** Obligatorio solo en ajuste (tipo = 2): stock físico contado */
  @ValidateIf((dto: CrearMovimientoDto) => dto.tipo === 2)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  a_remplazar?: number;
}
