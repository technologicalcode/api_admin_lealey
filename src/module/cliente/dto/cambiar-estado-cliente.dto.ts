import { Type } from 'class-transformer';
import { IsBoolean } from 'class-validator';

export class CambiarEstadoClienteDto {
  @Type(() => Boolean)
  @IsBoolean()
  activo: boolean;
}
