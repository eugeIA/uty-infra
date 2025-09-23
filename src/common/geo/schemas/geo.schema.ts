/* eslint-disable prettier/prettier */
// src/common/geo/schemas/geo.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false, versionKey: false })
export class Geo {
  @Prop({
    type: String,
    enum: ['Point'],
    required: true,
    default: 'Point',
  })
  type: string;

  @Prop({
    type: [Number],
    required: true,
    validate: {
      validator: (coords: number[]) => coords.length === 2,
      message: 'Les coordonnées doivent être [longitude, latitude]',
    },
  })
  coordinates: number[];
}

export type GeoDocument = Geo & Document;
export const GeoSchema = SchemaFactory.createForClass(Geo);