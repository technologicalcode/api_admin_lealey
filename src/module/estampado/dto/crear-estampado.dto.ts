import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CrearEstampadoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  descripcion: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  url_img: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
