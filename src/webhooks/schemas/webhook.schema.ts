/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../users/schemas/users.schema';

export type WebhookDocument = Webhook & Document;

@Schema({ timestamps: true })
export class Webhook {
  @Prop({ required: true })
  url: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  user: User;

  @Prop({ required: true })
  secret: string;

  /**
   * Liste des événements auxquels ce webhook est abonné.
   * Ex: ['auth.login', 'announcement.created'].
   * Si le tableau est vide, il est abonné à tous les événements.
   */
  @Prop({ type: [String], default: [] })
  events: string[];
}

export const WebhookSchema = SchemaFactory.createForClass(Webhook);