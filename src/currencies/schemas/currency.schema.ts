/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CurrencyDocument = Currency & Document;

@Schema({ timestamps: true })
export class Currency {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  symbol: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Number, required: true, default: 1 })
  exchangeRate: number;
}

export const CurrencySchema = SchemaFactory.createForClass(Currency);