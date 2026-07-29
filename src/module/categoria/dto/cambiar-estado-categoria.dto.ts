import { Type } from 'class-transformer';
import { IsBoolean } from 'class-validator';

export class CambiarEstadoCategoriaDto {
  @Type(() => Boolean)
  @IsBoolean()
  activo: boolean;
}
