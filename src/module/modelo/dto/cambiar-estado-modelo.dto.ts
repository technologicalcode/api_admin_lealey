import { IsBoolean } from 'class-validator';

export class CambiarEstadoModeloDto {
  @IsBoolean()
  activo: boolean;
}
