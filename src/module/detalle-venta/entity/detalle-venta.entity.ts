import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Venta } from '../../venta/entity/venta.entity';
import { Sku } from '../../sku/entity/sku.entity';

@Entity('vt_detalle')
export class DetalleVenta {
  @PrimaryGeneratedColumn({ name: 'iddetalleventa' })
  iddetalleventa: number;

  @Column({ name: 'id_venta', type: 'int' })
  id_venta: number;

  @Column({ name: 'idsku', type: 'int' })
  idsku: number;

  @Column({ name: 'precio_unit', type: 'decimal', precision: 10, scale: 2 })
  precio_unit: number;

  @Column({
    name: 'precio_unit_igv',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  precio_unit_igv: number;

  /** Al registrarse resta de alm_sku.stock_actual */
  @Column({ type: 'int' })
  cantidad: number;

  @Column({ name: 'total_detalle', type: 'decimal', precision: 10, scale: 2 })
  total_detalle: number;

  @ManyToOne(() => Venta, (venta) => venta.detalles)
  @JoinColumn({ name: 'id_venta' })
  venta: Venta;

  @ManyToOne(() => Sku, (sku) => sku.detallesVenta)
  @JoinColumn({ name: 'idsku' })
  sku: Sku;
}
