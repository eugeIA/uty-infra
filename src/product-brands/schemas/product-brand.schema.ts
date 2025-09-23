/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProductBrandDocument = ProductBrand & Document;

@Schema({ timestamps: true })
export class ProductBrand {
    @Prop({ required: true })
    name: string;

    @Prop()
    description?: string;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Category' }] })
    categories?: Types.ObjectId[]; // Références vers categories

    @Prop()
    logo: string;

    @Prop({ default: true })
    isActive: boolean;
}

export const ProductBrandSchema = SchemaFactory.createForClass(ProductBrand);