import { IsBoolean } from 'class-validator';

export class CambiarEstadoSkuDto {
  @IsBoolean()
  activo: boolean;
}
