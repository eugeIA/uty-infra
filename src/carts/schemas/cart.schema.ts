/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CartDocument = Cart & Document;

@Schema({ timestamps: true })

class CartProduct {
  @Prop({ type: Types.ObjectId, ref: 'Announcement', required: true })
  productId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1 })
  quantity: number;

  @Prop({
    type: String,
    enum: ['not payed', 'ordered', 'payed'],
    default: 'not payed',
  })
  status: string;
}

@Schema({ timestamps: true })
export class Cart {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['in progress', 'ordered'],
    default: 'in progress',
  })
  status: string;

  @Prop({ type: [CartProduct] })
  products: CartProduct[];
}

export const CartSchema = SchemaFactory.createForClass(Cart);
