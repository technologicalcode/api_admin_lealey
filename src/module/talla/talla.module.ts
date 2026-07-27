import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Talla } from './entity/talla.entity';
import { TallaController } from './talla.controller';
import { TallaService } from './talla.service';

@Module({
  imports: [TypeOrmModule.forFeature([Talla])],
  controllers: [TallaController],
  providers: [TallaService],
  exports: [TypeOrmModule, TallaService],
})
export class TallaModule {}
