/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/users.schema';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findOne(phone: string): Promise<any> {
    return this.userModel.findOne({ $or: [{ phone }, { verified_phone: phone }] }).exec();
  }

  async findById(id: string): Promise<any> {
    return this.userModel.findOne({_id: id}).exec();
  }

  async register(phone: string, username: string): Promise<any> {
    this.logger.log(`Creating new user via registration: ${username} - ${phone}`);
    const newUser = new this.userModel({ verified_phone: phone, username });
    return newUser.save();
  }

  async findByOAuth(provider: string, providerId: string): Promise<any> {
    const query = { [provider + 'Id']: providerId };
    return this.userModel.findOne(query).exec();
  }

  async findAll(): Promise<any> {
    return this.userModel.find().exec();
  }

  async createOAuthUser(profile: { provider: any; email: any; image: any; name: string, googleId: any }): Promise<UserDocument> {
    this.logger.log(`Creating new user via OAuth (${profile.provider}): ${profile.name}`);
    const newUser = new this.userModel({
      username: profile.name,
      email: profile.email,
      image: profile.image,
      provider: profile.provider,
      googleId: profile.googleId,
    });
    return newUser.save();
  }

  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    if (refreshToken) {
      this.logger.debug(`Updating refresh token for user ${userId}`);
      await this.userModel.findByIdAndUpdate(userId, { refreshToken });
    } else {
      this.logger.log(`Clearing refresh token for user ${userId}`);
      await this.userModel.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
    }
  }

  async updateFcmToken(userId: string, fcmToken: string): Promise<any> {
    this.logger.log(`Updating FCM token for user ${userId}`);
    return this.userModel.findByIdAndUpdate(
      userId,
      { fcmToken },
      { new: true },
    ).exec();
  }

  async removeFcmToken(userId: string): Promise<any> {
    // Utile si un utilisateur se déconnecte de tous les appareils
    return this.userModel.findByIdAndUpdate(userId, { $unset: { fcmToken: 1 } }, { new: true }).exec();
  }
}