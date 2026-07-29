import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Vista } from '../../vista/entity/vista.entity';

@Entity('sys_ruta')
export class Ruta {
  @PrimaryGeneratedColumn({ name: 'idruta' })
  idruta: number;

  @Column({ type: 'varchar' })
  path: string;

  @Column({ type: 'varchar' })
  nombre: string;

  @Column({ type: 'varchar', nullable: true })
  metodo: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => Vista, (vista) => vista.ruta)
  vistas: Vista[];
}
