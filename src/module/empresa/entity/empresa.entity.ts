import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Venta } from '../../venta/entity/venta.entity';

@Entity('empresa')
export class Empresa {
  @PrimaryGeneratedColumn({ name: 'id_empresa' })
  id_empresa: number;

  @Column({ type: 'varchar' })
  ruc: string;

  @Column({ name: 'razon_social', type: 'varchar' })
  razon_social: string;

  @OneToMany(() => Venta, (venta) => venta.empresa)
  ventas: Venta[];
}
