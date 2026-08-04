import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CrearTallaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  talla: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo_sku: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
