import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class ActualizarTallaDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  talla?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo_sku?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
