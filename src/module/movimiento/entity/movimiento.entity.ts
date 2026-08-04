import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Sku } from '../../sku/entity/sku.entity';
import { Usuario } from '../../usuario/entity/usuario.entity';

@Entity('alm_movimiento')
export class Movimiento {
  @PrimaryGeneratedColumn({ name: 'idmovimiento' })
  idmovimiento: number;

  @Column({ name: 'idsku', type: 'int' })
  idsku: number;

  @Column({ name: 'idusuario', type: 'int' })
  idusuario: number;

  /** 1 = entrada (suma), 2 = ajuste (reemplaza stock_actual con a_remplazar) */
  @Column({ type: 'int' })
  tipo: number;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ type: 'timestamp' })
  fecha: Date;

  @Column({ type: 'varchar' })
  motivo: string;

  /** Solo aplica cuando tipo = 2 (ajuste) */
  @Column({ name: 'a_remplazar', type: 'int', nullable: true })
  a_remplazar: number | null;

  @ManyToOne(() => Sku, (sku) => sku.movimientos)
  @JoinColumn({ name: 'idsku' })
  sku: Sku;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'idusuario' })
  usuario: Usuario;
}
