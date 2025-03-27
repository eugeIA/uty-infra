/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DeliveryPersonDocument = DeliveryPerson & Document;

@Schema({ timestamps: true })
export class DeliveryPerson {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;

  @Prop({ required: true })
  vehicleType: string;

  @Prop({ required: true })
  vehicleNumber: string;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ default: 0 })
  rating: number;

  @Prop({ default: 0 })
  totalDeliveries: number;
}

export const DeliveryPersonSchema = SchemaFactory.createForClass(DeliveryPerson);