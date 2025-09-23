/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Geo, GeoSchema } from '../../common/geo/schemas/geo.schema';

export type ShopDocument = Shop & Document;

@Schema({ timestamps: true })
export class Shop {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;
  
    @Prop({ required: true })
    name: string;
  
    @Prop()
    description?: string;
  
    @Prop()
    logo?: string;

    @Prop()
    ownerIdCard?: string;
  
    @Prop()
    subscription?: string;
  
    @Prop({ type: [Number] }) // Tableau de notes (ratings)
    ratings?: number[];
  
    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] })
    followers?: Types.ObjectId[];
  
    @Prop({ type: GeoSchema })
    location?: Geo;
  
    @Prop()
    idnat?: string;
  
    @Prop()
    rccm?: string;
  
    @Prop()
    nif?: string;
  
    @Prop()
    isCorporate?: boolean;

    @Prop({ default: true })
    isActive: boolean;
}

export const ShopSchema = SchemaFactory.createForClass(Shop);