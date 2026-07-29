import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { GrupoPermiso } from '../../grupo-permiso/entity/grupo-permiso.entity';

@Entity('sys_accion')
export class Accion {
  @PrimaryGeneratedColumn({ name: 'idaccion' })
  idaccion: number;

  @Column({ type: 'varchar', unique: true })
  codigo: string;

  @Column({ type: 'varchar' })
  nombre: string;

  @OneToMany(() => GrupoPermiso, (grupoPermiso) => grupoPermiso.accion)
  grupoPermisos: GrupoPermiso[];
}
