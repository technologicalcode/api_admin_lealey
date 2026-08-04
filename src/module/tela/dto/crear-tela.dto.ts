import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CrearTelaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  descripcion: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo_sku: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  abreviatura: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
