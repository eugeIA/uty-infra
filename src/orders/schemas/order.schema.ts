/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Geo } from '../../common/geo/schemas/geo.schema';

export type OrderDocument = Order & Document;

@Schema({ timestamps: true })
class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Announcement', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: [OrderItem], required: true })
  items: OrderItem[];

  @Prop({ required: true })
  totalAmount: number;

  @Prop({ type: Geo, required: true })
  deliveryAddress: Geo;

  @Prop({
    type: String,
    enum: ['pending', 'confirmed', 'in_delivery', 'delivered', 'cancelled'],
    default: 'pending'
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'DeliveryPerson' })
  deliveryPersonId?: Types.ObjectId;
}

export const OrderSchema = SchemaFactory.createForClass(Order);