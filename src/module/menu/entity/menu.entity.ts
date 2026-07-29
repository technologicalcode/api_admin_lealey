import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Vista } from '../../vista/entity/vista.entity';

@Entity('sys_menu')
export class Menu {
  @PrimaryGeneratedColumn({ name: 'idmenu' })
  idmenu: number;

  @Column({ name: 'idpadre', type: 'int', nullable: true })
  idpadre: number | null;

  @Column({ name: 'idvista', type: 'int', nullable: true })
  idvista: number | null;

  @Column({ type: 'varchar' })
  titulo: string;

  @Column({ type: 'varchar', nullable: true })
  icono: string;

  @Column({ type: 'int', default: 0 })
  orden: number;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @ManyToOne(() => Menu, (menu) => menu.hijos, { nullable: true })
  @JoinColumn({ name: 'idpadre' })
  padre: Menu | null;

  @OneToMany(() => Menu, (menu) => menu.padre)
  hijos: Menu[];

  @ManyToOne(() => Vista, (vista) => vista.menus, { nullable: true })
  @JoinColumn({ name: 'idvista' })
  vista: Vista | null;
}
