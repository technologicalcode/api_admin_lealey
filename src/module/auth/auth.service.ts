import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { StringValue } from 'ms';
import { MenuService } from '../menu/menu.service';
import { Usuario } from '../usuario/entity/usuario.entity';
import { UsuarioService } from '../usuario/usuario.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly menuService: MenuService,
    private readonly configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto) {
    const usuario = await this.usuarioService.findByUsername(loginDto.username);

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordOk = await bcrypt.compare(
      loginDto.password,
      usuario.password,
    );

    if (!passwordOk) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return {
      message: 'Login exitoso',
      data: await this.issueTokens(usuario),
    };
  }

  async refresh(refreshTokenDto: RefreshTokenDto) {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(
        refreshTokenDto.refresh_token,
        {
          secret: this.getRefreshSecret(),
        },
      );
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Refresh token inválido');
    }

    const usuario = await this.usuarioService.findById(payload.sub);
    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Usuario no autorizado');
    }

    return {
      message: 'Token renovado',
      data: await this.issueTokens(usuario),
    };
  }

  async getSession(idusuario: number) {
    const usuario = await this.usuarioService.findById(idusuario);
    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Sesión inválida');
    }

    const { password: _, ...safeUsuario } = usuario;
    const [menu, permisos] = await Promise.all([
      this.menuService.getMenuForUsuario(idusuario),
      this.menuService.getPermisosForUsuario(idusuario),
    ]);

    return {
      message: 'Sesión obtenida',
      data: {
        usuario: safeUsuario,
        menu,
        permisos,
      },
    };
  }

  private async issueTokens(usuario: Usuario) {
    const basePayload = {
      sub: usuario.idusuario,
      username: usuario.username,
    };

    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(
        { ...basePayload, type: 'access' } satisfies JwtPayload,
        {
          secret: this.getAccessSecret(),
          expiresIn: this.configService.get<string>(
            'JWT_EXPIRES_IN',
            '15m',
          ) as StringValue,
        },
      ),
      this.jwtService.signAsync(
        { ...basePayload, type: 'refresh' } satisfies JwtPayload,
        {
          secret: this.getRefreshSecret(),
          expiresIn: this.configService.get<string>(
            'JWT_REFRESH_EXPIRES_IN',
            '7d',
          ) as StringValue,
        },
      ),
    ]);

    return { access_token, refresh_token };
  }

  private getAccessSecret() {
    return this.configService.get<string>(
      'JWT_SECRET',
      'lealey-dev-secret-change-me',
    );
  }

  private getRefreshSecret() {
    return this.configService.get<string>(
      'JWT_REFRESH_SECRET',
      'lealey-dev-refresh-secret-change-me',
    );
  }
}
