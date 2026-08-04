import { IsBoolean } from 'class-validator';

export class CambiarEstadoTallaDto {
  @IsBoolean()
  activo: boolean;
}
