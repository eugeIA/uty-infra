/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../users/schemas/users.schema';
// import { Category } from '../../categories/schemas/category.schema';
// import { Subcategory } from '../../subcategories/schemas/subcategory.schema';
// import { ProductBrand } from '../../product-brands/schemas/product-brand.schema';
// import { ProductType } from '../../product-types/schemas/product-type.schema';
// import { Shop } from '../../shops/schemas/shop.schema';
// import { Geo, GeoSchema } from '../../common/geo/schemas/geo.schema';
import { Comment } from '../../comments/schemas/comment.schema';

export type AnnouncementDocument = Announcement & Document;

@Schema({ timestamps: true })
export class Announcement {
    @Prop({ type: Types.ObjectId, ref: 'Seller' })
    seller?: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'Shop' })
    shop?: Types.ObjectId;
  
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: User;
  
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

    @Prop({ type: [String] })
    address?: string[];
  
    @Prop({ type: Number, default: 0 })
    views: number;
  
    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
    likes?: User[];
  
    @Prop({ type: Object })
    weightRange?: {
      valueMin: number;
      valueMax: number;
    };
  
    @Prop()
    offer_type?: string;
  
    @Prop()
    condition?: string;

    // real estate
    @Prop()
    area?: string;
    @Prop()
    rooms?: string;
    @Prop()
    rent?: string;
    @Prop()
    isRent?: string;

    // service
    @Prop()
    availability?:string;
    @Prop()
    service_area?: string;
    @Prop()
    payment_frequency?: string

    // mode
    @Prop()
    size?:string
    @Prop()
    color?:string

    // auto
    @Prop()
    gearbox?:string
    @Prop()
    fuel?:string
    @Prop()
    year?:string
    @Prop()
    mileage?:string
    @Prop()
    autoModel?:string
  
    @Prop({ type: Boolean, default: false })
    isSold?: boolean;

    @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Comment' }], default: [] })
    comments: Comment[];
}

export const AnnouncementSchema = SchemaFactory.createForClass(Announcement);