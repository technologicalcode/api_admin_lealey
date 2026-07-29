import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Modelo } from '../../modelo/entity/modelo.entity';

@Entity('alm_categoria')
export class Categoria {
  @PrimaryGeneratedColumn({ name: 'idcategoria' })
  idcategoria: number;

  @Column({ name: 'codigo_sku', type: 'varchar' })
  codigo_sku: string;

  @Column({ type: 'varchar' })
  abreviatura: string;

  @Column({ type: 'varchar', default: '' })
  nombre: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  descripcion: string | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => Modelo, (modelo) => modelo.categoria)
  modelos: Modelo[];
}
