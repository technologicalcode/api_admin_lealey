import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Categoria } from '../../categoria/entity/categoria.entity';
import { Sku } from '../../sku/entity/sku.entity';

@Entity('alm_modelos')
export class Modelo {
  @PrimaryGeneratedColumn({ name: 'idmodelo' })
  idmodelo: number;

  @Column({ type: 'varchar' })
  descripcion: string;

  @Column({ type: 'varchar' })
  abreviatura: string;

  @Column({ name: 'idcategoria', type: 'int' })
  idcategoria: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  @Column({ name: 'precio_igv', type: 'decimal', precision: 10, scale: 2 })
  precio_igv: number;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @ManyToOne(() => Categoria, (categoria) => categoria.modelos)
  @JoinColumn({ name: 'idcategoria' })
  categoria: Categoria;

  @OneToMany(() => Sku, (sku) => sku.modelo)
  skus: Sku[];
}
