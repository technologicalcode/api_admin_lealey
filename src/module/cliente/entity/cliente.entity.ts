import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Ubigeo } from '../../ubigeo/entity/ubigeo.entity';
import { Venta } from '../../venta/entity/venta.entity';

@Entity('cliente')
export class Cliente {
  @PrimaryGeneratedColumn({ name: 'idcliente' })
  idcliente: number;

  @Column({ name: 'num_doc', type: 'varchar' })
  num_doc: string;

  @Column({ type: 'varchar' })
  nombre: string;

  @Column({ type: 'varchar' })
  apellido: string;

  @Column({ type: 'varchar' })
  direccion: string;

  @Column({ name: 'id_ubigeo', type: 'int' })
  id_ubigeo: number;

  @ManyToOne(() => Ubigeo, (ubigeo) => ubigeo.clientes)
  @JoinColumn({ name: 'id_ubigeo' })
  ubigeo: Ubigeo;

  @OneToMany(() => Venta, (venta) => venta.cliente)
  ventas: Venta[];
}
