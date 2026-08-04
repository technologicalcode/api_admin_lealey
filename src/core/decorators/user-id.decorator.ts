import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthUser } from '../interfaces/auth-user.interface';

/**
 * Extrae el idusuario de la sesión JWT.
 *
 * @example
 * crear(@UserId() idusuario: number) { ... }
 */
export const UserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): number => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthUser | undefined;

    if (!user?.idusuario) {
      throw new UnauthorizedException(
        'No hay usuario autenticado en la sesión',
      );
    }

    return user.idusuario;
  },
);
