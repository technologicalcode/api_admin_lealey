import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ubigeo } from '../../ubigeo/entity/ubigeo.entity';

@Entity('departamento')
export class Departamento {
  @PrimaryGeneratedColumn({ name: 'id_dpto' })
  id_dpto: number;

  @Column({ type: 'varchar' })
  descripcion: string;

  @OneToMany(() => Ubigeo, (ubigeo) => ubigeo.departamento)
  ubigeos: Ubigeo[];
}
