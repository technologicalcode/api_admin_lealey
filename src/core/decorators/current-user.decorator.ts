import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUser } from '../interfaces/auth-user.interface';

/**
 * Extrae el usuario autenticado de la request (inyectado por JwtStrategy).
 *
 * @example
 * // usuario completo
 * @CurrentUser() user: AuthUser
 *
 * // solo un campo
 * @CurrentUser('idusuario') idusuario: number
 */
export const CurrentUser = createParamDecorator(
  (data: keyof AuthUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthUser | undefined;

    if (!user) {
      return undefined;
    }

    return data ? user[data] : user;
  },
);
