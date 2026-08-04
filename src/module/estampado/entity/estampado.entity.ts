import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Sku } from '../../sku/entity/sku.entity';

@Entity('alm_estampados')
export class Estampado {
  @PrimaryGeneratedColumn({ name: 'idestampado' })
  idestampado: number;

  @Column({ type: 'varchar' })
  descripcion: string;

  @Column({ name: 'url_img', type: 'varchar' })
  url_img: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => Sku, (sku) => sku.estampado)
  skus: Sku[];
}
