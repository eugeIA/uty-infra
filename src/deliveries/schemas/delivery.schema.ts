import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type DeliveryDocument = Delivery & Document;

@Schema({ timestamps: true })
export class Delivery {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Order', required: true })
  orderId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'DeliveryPerson' })
  deliveryPersonId: MongooseSchema.Types.ObjectId;

  @Prop({
    required: true,
    enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'],
    default: 'pending',
  })
  status: string;

  @Prop()
  deliveredAt?: Date;

  @Prop({ min: 1, max: 5 })
  rating?: number;
}

export const DeliverySchema = SchemaFactory.createForClass(Delivery);