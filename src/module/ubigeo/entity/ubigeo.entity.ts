import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Distrito } from '../../distrito/entity/distrito.entity';
import { Provincia } from '../../provincia/entity/provincia.entity';
import { Departamento } from '../../departamento/entity/departamento.entity';
import { Cliente } from '../../cliente/entity/cliente.entity';

@Entity('ubigeo')
export class Ubigeo {
  @PrimaryGeneratedColumn({ name: 'id_ubigeo' })
  id_ubigeo: number;

  @Column({ name: 'id_dtto', type: 'int' })
  id_dtto: number;

  @Column({ name: 'id_prov', type: 'int' })
  id_prov: number;

  @Column({ name: 'id_dpto', type: 'int' })
  id_dpto: number;

  @ManyToOne(() => Distrito, (distrito) => distrito.ubigeos)
  @JoinColumn({ name: 'id_dtto' })
  distrito: Distrito;

  @ManyToOne(() => Provincia, (provincia) => provincia.ubigeos)
  @JoinColumn({ name: 'id_prov' })
  provincia: Provincia;

  @ManyToOne(() => Departamento, (departamento) => departamento.ubigeos)
  @JoinColumn({ name: 'id_dpto' })
  departamento: Departamento;

  @OneToMany(() => Cliente, (cliente) => cliente.ubigeo)
  clientes: Cliente[];
}
