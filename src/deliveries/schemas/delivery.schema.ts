/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Geo } from '../../common/geo/schemas/geo.schema';

export type DeliveryDocument = Delivery & Document;

@Schema({ timestamps: true })
export class Delivery {
  @Prop({ type: Types.ObjectId, ref: 'Order', required: true })
  orderId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'DeliveryPerson', required: true })
  deliveryPersonId: Types.ObjectId;

  @Prop({ type: Geo, required: true })
  pickupLocation: Geo;

  @Prop({ type: Geo, required: true })
  deliveryLocation: Geo;

  @Prop({
    type: String,
    enum: ['assigned', 'picked_up', 'in_transit', 'delivered', 'failed'],
    default: 'assigned'
  })
  status: string;

  @Prop()
  notes?: string;

  @Prop()
  deliveredAt?: Date;

  @Prop({ default: 0 })
  rating?: number;
}

export const DeliverySchema = SchemaFactory.createForClass(Delivery);