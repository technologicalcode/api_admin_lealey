import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Sku } from '../../sku/entity/sku.entity';

@Entity('alm_tela')
export class Tela {
  @PrimaryGeneratedColumn({ name: 'idtela' })
  idtela: number;

  @Column({ type: 'varchar' })
  descripcion: string;

  @Column({ name: 'codigo_sku', type: 'varchar' })
  codigo_sku: string;

  @Column({ type: 'varchar' })
  abreviatura: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => Sku, (sku) => sku.tela)
  skus: Sku[];
}
