import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UsuarioGrupo } from '../../usuario-grupo/entity/usuario-grupo.entity';

@Entity('sys_usuario')
export class Usuario {
  @PrimaryGeneratedColumn({ name: 'idusuario' })
  idusuario: number;

  @Column({ type: 'varchar', unique: true })
  username: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'varchar' })
  nombre: string;

  @Column({ type: 'varchar' })
  apellido: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => UsuarioGrupo, (usuarioGrupo) => usuarioGrupo.usuario)
  usuarioGrupos: UsuarioGrupo[];
}
