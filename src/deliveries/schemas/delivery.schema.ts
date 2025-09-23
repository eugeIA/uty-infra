import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Order } from '../../orders/schemas/order.schema';
import { DeliveryPerson } from '../../delivery-persons/schemas/delivery-person.schema';

export type DeliveryDocument = Delivery & Document;

@Schema({ timestamps: true })
export class Delivery {
  @Prop({ type: Types.ObjectId, ref: 'Order', required: true })
  orderId: Order | Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'DeliveryPerson' })
  deliveryPersonId: DeliveryPerson | Types.ObjectId;

  @Prop({
    type: String,
    enum: ['pending', 'assigned', 'in_transit', 'delivered', 'failed'],
    default: 'pending',
  })
  status: string;

  @Prop()
  pickupLocation: string;

  @Prop()
  deliveryLocation: string;

  @Prop()
  deliveredAt: Date;
}

export const DeliverySchema = SchemaFactory.createForClass(Delivery);