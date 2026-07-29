import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Ruta } from '../../ruta/entity/ruta.entity';
import { GrupoPermiso } from '../../grupo-permiso/entity/grupo-permiso.entity';
import { Menu } from '../../menu/entity/menu.entity';

@Entity('sys_vista')
export class Vista {
  @PrimaryGeneratedColumn({ name: 'idvista' })
  idvista: number;

  @Column({ type: 'varchar', unique: true })
  codigo: string;

  @Column({ type: 'varchar' })
  nombre: string;

  @Column({ name: 'idruta', type: 'int', nullable: true })
  idruta: number | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @ManyToOne(() => Ruta, (ruta) => ruta.vistas, { nullable: true })
  @JoinColumn({ name: 'idruta' })
  ruta: Ruta | null;

  @OneToMany(() => GrupoPermiso, (grupoPermiso) => grupoPermiso.vista)
  grupoPermisos: GrupoPermiso[];

  @OneToMany(() => Menu, (menu) => menu.vista)
  menus: Menu[];
}
