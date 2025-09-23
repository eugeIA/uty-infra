/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProductTypeDocument = ProductType & Document;

@Schema({ timestamps: true, collection: 'producttypes' })
export class ProductType {
    @Prop({ required: true })
    name: string;
  
    @Prop()
    description?: string;
  
    @Prop({ type: [{ type: Types.ObjectId, ref: 'Subcategory' }] })
    subcategories?: Types.ObjectId[]; // Références vers Subcategories
}

export const ProductTypeSchema = SchemaFactory.createForClass(ProductType);