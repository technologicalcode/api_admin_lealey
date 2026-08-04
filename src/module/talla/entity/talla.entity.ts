import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Sku } from '../../sku/entity/sku.entity';

@Entity('alm_talla')
export class Talla {
  @PrimaryGeneratedColumn({ name: 'idtalla' })
  idtalla: number;

  @Column({ type: 'varchar' })
  talla: string;

  @Column({ name: 'codigo_sku', type: 'varchar' })
  codigo_sku: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => Sku, (sku) => sku.talla)
  skus: Sku[];
}
