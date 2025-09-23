/* eslint-disable prettier/prettier */
// src/common/geo/geo.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Geo, GeoSchema } from './schemas/geo.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Geo.name, schema: GeoSchema }]),
  ],
  exports: [MongooseModule],
})
export class GeoModule {}