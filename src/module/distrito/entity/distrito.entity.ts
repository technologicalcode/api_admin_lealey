import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ubigeo } from '../../ubigeo/entity/ubigeo.entity';

@Entity('distrito')
export class Distrito {
  @PrimaryGeneratedColumn({ name: 'id_dtto' })
  id_dtto: number;

  @Column({ type: 'varchar' })
  descripcion: string;

  @OneToMany(() => Ubigeo, (ubigeo) => ubigeo.distrito)
  ubigeos: Ubigeo[];
}
