import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Grupo } from '../../grupo/entity/grupo.entity';
import { Vista } from '../../vista/entity/vista.entity';
import { Accion } from '../../accion/entity/accion.entity';

@Entity('sys_grupo_permiso')
@Unique(['idgrupo', 'idvista', 'idaccion'])
export class GrupoPermiso {
  @PrimaryGeneratedColumn({ name: 'idgrupopermiso' })
  idgrupopermiso: number;

  @Column({ name: 'idgrupo', type: 'int' })
  idgrupo: number;

  @Column({ name: 'idvista', type: 'int' })
  idvista: number;

  @Column({ name: 'idaccion', type: 'int' })
  idaccion: number;

  @ManyToOne(() => Grupo, (grupo) => grupo.grupoPermisos)
  @JoinColumn({ name: 'idgrupo' })
  grupo: Grupo;

  @ManyToOne(() => Vista, (vista) => vista.grupoPermisos)
  @JoinColumn({ name: 'idvista' })
  vista: Vista;

  @ManyToOne(() => Accion, (accion) => accion.grupoPermisos)
  @JoinColumn({ name: 'idaccion' })
  accion: Accion;
}
