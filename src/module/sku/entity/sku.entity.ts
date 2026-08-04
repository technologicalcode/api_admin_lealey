import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Modelo } from '../../modelo/entity/modelo.entity';
import { Talla } from '../../talla/entity/talla.entity';
import { Tela } from '../../tela/entity/tela.entity';
import { Estampado } from '../../estampado/entity/estampado.entity';
import { Movimiento } from '../../movimiento/entity/movimiento.entity';
import { DetalleVenta } from '../../detalle-venta/entity/detalle-venta.entity';

@Entity('alm_sku')
export class Sku {
  @PrimaryGeneratedColumn({ name: 'idsku' })
  idsku: number;

  @Column({ name: 'idmodelo', type: 'int' })
  idmodelo: number;

  @Column({ name: 'idtalla', type: 'int' })
  idtalla: number;

  @Column({ name: 'idtela', type: 'int' })
  idtela: number;

  @Column({ name: 'idestampado', type: 'int', nullable: true })
  idestampado: number | null;

  @Column({ type: 'varchar', unique: true })
  sku: string;

  @Column({ name: 'stock_actual', type: 'int' })
  stock_actual: number;

  @Column({ name: 'stock_minimo', type: 'int' })
  stock_minimo: number;

  @Column({ name: 'cat_codigo_sku', type: 'varchar' })
  cat_codigo_sku: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @ManyToOne(() => Modelo, (modelo) => modelo.skus)
  @JoinColumn({ name: 'idmodelo' })
  modelo: Modelo;

  @ManyToOne(() => Talla, (talla) => talla.skus)
  @JoinColumn({ name: 'idtalla' })
  talla: Talla;

  @ManyToOne(() => Tela, (tela) => tela.skus)
  @JoinColumn({ name: 'idtela' })
  tela: Tela;

  @ManyToOne(() => Estampado, (estampado) => estampado.skus, { nullable: true })
  @JoinColumn({ name: 'idestampado' })
  estampado: Estampado | null;

  @OneToMany(() => Movimiento, (movimiento) => movimiento.sku)
  movimientos: Movimiento[];

  @OneToMany(() => DetalleVenta, (detalle) => detalle.sku)
  detallesVenta: DetalleVenta[];
}
