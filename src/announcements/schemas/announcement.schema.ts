/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
// import { User } from '../../users/schemas/users.schema';
// import { Category } from '../../categories/schemas/category.schema';
// import { Subcategory } from '../../subcategories/schemas/subcategory.schema';
// import { ProductBrand } from '../../product-brands/schemas/product-brand.schema';
// import { ProductType } from '../../product-types/schemas/product-type.schema';
// import { Shop } from '../../shops/schemas/shop.schema';
// import { Geo, GeoSchema } from '../../common/geo/schemas/geo.schema';

export type AnnouncementDocument = Announcement & Document;

@Schema({ timestamps: true })
export class Announcement {
    @Prop({ type: Types.ObjectId, ref: 'Seller' })
    seller?: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'Shop' })
    shop?: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
    category: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'ProductType' })
    type?: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'ProductBrand' })
    brand?: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'Subcategory' })
    subcategory?: Types.ObjectId;
  
    @Prop({ required: true })
    name: string;
  
    @Prop()
    description?: string;
  
    @Prop({ type: Number, default: 0 })
    price?: number;
  
    @Prop({ type: Number, default: 0 })
    quantity?: number;
  
    @Prop({ type: Object })
    priceRange?: {
      minimum: number;
      maximum: number;
    };
  
    @Prop()
    rentPrice?: number;
  
    @Prop({ type: Types.ObjectId, ref: 'Currency' })
    currency?: Types.ObjectId;
  
    @Prop({ type: [String] })
    images?: string[];
  
    @Prop({ type: [String] })
    location?: string[];
  
    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
    seen?: Types.ObjectId[];
  
    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
    likes?: Types.ObjectId[];
  
    @Prop({ type: Object })
    weightRange?: {
      valueMin: number;
      valueMax: number;
    };
  
    @Prop()
    offer_type?: string;
  
    @Prop()
    rent?: string;
  
    @Prop()
    condition?: string;
  
    @Prop({ type: Boolean, default: false })
    isSold?: boolean;
}

export const AnnouncementSchema = SchemaFactory.createForClass(Announcement);