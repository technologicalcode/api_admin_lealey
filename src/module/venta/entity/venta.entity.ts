import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Cliente } from '../../cliente/entity/cliente.entity';
import { Empresa } from '../../empresa/entity/empresa.entity';
import { DetalleVenta } from '../../detalle-venta/entity/detalle-venta.entity';
import { Usuario } from '../../usuario/entity/usuario.entity';

@Entity('venta')
export class Venta {
  @PrimaryGeneratedColumn({ name: 'id_venta' })
  id_venta: number;

  @Column({ name: 'id_cliente', type: 'int' })
  id_cliente: number;

  @Column({ name: 'id_empresa', type: 'int' })
  id_empresa: number;

  @Column({ name: 'idusuario', type: 'int' })
  idusuario: number;

  @Column({ type: 'timestamp' })
  fecha: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @ManyToOne(() => Cliente, (cliente) => cliente.ventas)
  @JoinColumn({ name: 'id_cliente' })
  cliente: Cliente;

  @ManyToOne(() => Empresa, (empresa) => empresa.ventas)
  @JoinColumn({ name: 'id_empresa' })
  empresa: Empresa;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'idusuario' })
  usuario: Usuario;

  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta)
  detalles: DetalleVenta[];
}
