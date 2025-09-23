/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BillingDocument = Billing & Document;

@Schema({ timestamps: true })
export class Billing {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;
  
    @Prop({ required: true })
    type: string;
  
    @Prop({ type: Date, required: true })
    expirateAt: Date;
  
    @Prop({ type: Boolean, default: false })
    isActive?: boolean;
}

export const BillingSchema = SchemaFactory.createForClass(Billing);