import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ubigeo } from '../../ubigeo/entity/ubigeo.entity';

@Entity('provincia')
export class Provincia {
  @PrimaryGeneratedColumn({ name: 'id_prov' })
  id_prov: number;

  @Column({ type: 'varchar' })
  descripcion: string;

  @OneToMany(() => Ubigeo, (ubigeo) => ubigeo.provincia)
  ubigeos: Ubigeo[];
}
