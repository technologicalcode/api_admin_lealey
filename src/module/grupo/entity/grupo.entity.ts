import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UsuarioGrupo } from '../../usuario-grupo/entity/usuario-grupo.entity';
import { GrupoPermiso } from '../../grupo-permiso/entity/grupo-permiso.entity';

@Entity('sys_grupo')
export class Grupo {
  @PrimaryGeneratedColumn({ name: 'idgrupo' })
  idgrupo: number;

  @Column({ type: 'varchar' })
  nombre: string;

  @Column({ type: 'varchar', nullable: true })
  descripcion: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => UsuarioGrupo, (usuarioGrupo) => usuarioGrupo.grupo)
  usuarioGrupos: UsuarioGrupo[];

  @OneToMany(() => GrupoPermiso, (grupoPermiso) => grupoPermiso.grupo)
  grupoPermisos: GrupoPermiso[];
}
