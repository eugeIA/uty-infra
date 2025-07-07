/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/users.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async findOne(phone: string): Promise<UserDocument | null> {
    // Recherche par téléphone vérifié ou non
    return this.userModel.findOne({ $or: [{ phone }, { verified_phone: phone }] }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async register(phone: string, username: string): Promise<UserDocument> {
    const existingUser = await this.userModel.findOne({ verified_phone: phone });
    if (existingUser) {
      throw new ConflictException('phone number already exists');
    }

    const newUser = new this.userModel({
      verified_phone: phone,
      username: username,
      provider: 'phone'
    });

    return newUser.save();
  }
  
  async findOrCreateByPhone(phone: string): Promise<any> {
    let user = await this.userModel.findOne({ phone });
    if (!user) {
      user = new this.userModel({ phone });
      await user.save();
    }
    return user;
  }

  async updateRefreshToken(userId: string, refreshToken: string | null) {
    await this.userModel.findByIdAndUpdate(userId, { refreshToken });
  }

  async findByOAuth(provider: string, providerId: string): Promise<UserDocument | null> {
    // Cette approche est plus générique et évite les erreurs de frappe
    const query = {
      provider,
      googleId: providerId,
    };
    return this.userModel.findOne(query).exec();
  }
  
  async createOAuthUser(profile: { provider: string; googleId?: string; email: string; name: string; image?: string }): Promise<UserDocument> {
    const user = new this.userModel({
      provider: profile.provider,
      googleId: profile.googleId,
      email: profile.email,
      username: profile.name,
      image: profile.image,
    });
    return user.save();
  }

  async findAll() {
    const users = await this.userModel.find()
    console.log(users)
    return users;
  }
}
