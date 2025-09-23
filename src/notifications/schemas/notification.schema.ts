/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type NotificationDocument = Notification & Document;

@Schema({ timestamps: true })
export class Notification {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;

    @Prop()
    title: string;

    @Prop()
    screen: string;

    @Prop()
    body: string;
  
    @Prop()
    url: string;
  
    @Prop({ type: Boolean, default: false })
    isReaded?: boolean;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);