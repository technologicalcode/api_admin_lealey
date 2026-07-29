import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Usuario } from '../../usuario/entity/usuario.entity';
import { Grupo } from '../../grupo/entity/grupo.entity';

@Entity('sys_usuario_grupo')
@Unique(['idusuario', 'idgrupo'])
export class UsuarioGrupo {
  @PrimaryGeneratedColumn({ name: 'idusuariogrupo' })
  idusuariogrupo: number;

  @Column({ name: 'idusuario', type: 'int' })
  idusuario: number;

  @Column({ name: 'idgrupo', type: 'int' })
  idgrupo: number;

  @ManyToOne(() => Usuario, (usuario) => usuario.usuarioGrupos)
  @JoinColumn({ name: 'idusuario' })
  usuario: Usuario;

  @ManyToOne(() => Grupo, (grupo) => grupo.usuarioGrupos)
  @JoinColumn({ name: 'idgrupo' })
  grupo: Grupo;
}
