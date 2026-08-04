import { IsBoolean } from 'class-validator';

export class CambiarEstadoEstampadoDto {
  @IsBoolean()
  activo: boolean;
}
