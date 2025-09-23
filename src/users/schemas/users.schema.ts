/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Geo } from '../../common/geo/schemas/geo.schema';
import { Role } from '../../auth/enums/roles.enum';

export type UserDocument = User & Document;

@Schema({
    timestamps: true,
    collection: 'users',
})
export class User {
    @Prop({
        required: true,
        minlength: 3,
        maxlength: 20,
        index: true,
        trim: true,
    })
    username: string;

    @Prop({ type: [String], enum: Role, default: [Role.User] })
    roles: Role[];

    @Prop({ unique: true, sparse: true })
    googleId?: string;

    @Prop({ unique: true, sparse: true })
    facebookId?: string;

    @Prop({ maxlength: 50, lowercase: true, trim: true })
    email?: string;

    @Prop({ maxlength: 30 })
    phone?: string;

    @Prop({ maxlength: 30 })
    verified_phone?: string;

    @Prop({ minlength: 8, select: false })
    password?: string;

    @Prop()
    image?: string;

    @Prop()
    provider?: string;

    @Prop({ type: String, required: false, index: true })
    fcmToken?: string;

    @Prop()
    accessToken?: string;

    @Prop({ type: String, required: false, select: false })
    refreshToken?: string | null;

    @Prop({ default: null })
    token?: string;

    @Prop({ default: false })
    isAdmin: boolean;

    @Prop({ type: Geo })
    location?: Geo;

    @Prop({ min: 0, max: 5, default: 0 })
    rating?: number;
}

export const UserSchema = SchemaFactory.createForClass(User);
