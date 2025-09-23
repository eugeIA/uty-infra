import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type DeliveryPersonDocument = DeliveryPerson & Document;

@Schema({ timestamps: true })
export class Vehicle {
  @Prop({ required: true })
  model: string;

  @Prop({ required: true })
  licensePlate: string;

  @Prop({ required: true, enum: ['motorcycle', 'bicycle', 'car'] })
  type: string;
}

@Schema({ timestamps: true })
export class DeliveryPerson {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ min: 0, max: 5, default: 0 })
  rating: number;

  @Prop({ default: 0 })
  totalDeliveries: number;

  @Prop({ type: Vehicle })
  vehicle: Vehicle;
}

export const DeliveryPersonSchema = SchemaFactory.createForClass(DeliveryPerson);