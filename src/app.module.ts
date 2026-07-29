import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriaModule } from './module/categoria/categoria.module';
import { ModeloModule } from './module/modelo/modelo.module';
import { TallaModule } from './module/talla/talla.module';
import { TelaModule } from './module/tela/tela.module';
import { EstampadoModule } from './module/estampado/estampado.module';
import { SkuModule } from './module/sku/sku.module';
import { MovimientoModule } from './module/movimiento/movimiento.module';
import { DepartamentoModule } from './module/departamento/departamento.module';
import { ProvinciaModule } from './module/provincia/provincia.module';
import { DistritoModule } from './module/distrito/distrito.module';
import { UbigeoModule } from './module/ubigeo/ubigeo.module';
import { ClienteModule } from './module/cliente/cliente.module';
import { EmpresaModule } from './module/empresa/empresa.module';
import { VentaModule } from './module/venta/venta.module';
import { DetalleVentaModule } from './module/detalle-venta/detalle-venta.module';
import { UsuarioModule } from './module/usuario/usuario.module';
import { GrupoModule } from './module/grupo/grupo.module';
import { UsuarioGrupoModule } from './module/usuario-grupo/usuario-grupo.module';
import { RutaModule } from './module/ruta/ruta.module';
import { VistaModule } from './module/vista/vista.module';
import { AccionModule } from './module/accion/accion.module';
import { GrupoPermisoModule } from './module/grupo-permiso/grupo-permiso.module';
import { MenuModule } from './module/menu/menu.module';
import { AuthModule } from './module/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: Number(configService.get('DB_PORT', 5434)),
        username: configService.get<string>('DB_USERNAME', 'lealey'),
        password: configService.get<string>('DB_PASSWORD', 'po'),
        database: configService.get<string>('DB_DATABASE', 'db_lealey'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    CategoriaModule,
    ModeloModule,
    TallaModule,
    TelaModule,
    EstampadoModule,
    SkuModule,
    MovimientoModule,
    DepartamentoModule,
    ProvinciaModule,
    DistritoModule,
    UbigeoModule,
    ClienteModule,
    EmpresaModule,
    VentaModule,
    DetalleVentaModule,
    UsuarioModule,
    GrupoModule,
    UsuarioGrupoModule,
    RutaModule,
    VistaModule,
    AccionModule,
    GrupoPermisoModule,
    MenuModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
