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
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async findOne(phone: string) {
    const user = await this.userModel.findOne({ verified_phone: phone });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async register(phone: string, username: string) {
    
    const existingUser = await this.userModel.findOne({ verified_phone: phone });
    if (existingUser) {
      throw new ConflictException('phone number already exists');
    }

    const user = new this.userModel({
      verified_phone: phone,
      username: username,
      provider: 'phone'
    });

    const newUser = await user.save();

    const payload = { phone: newUser.verified_phone, sub: newUser._id };
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }

  async login(phone: string) {
    const user = await this.userModel.findOne({ verified_phone: phone });

    if (!user) {
      throw new UnauthorizedException('Not found user with this phone number');
    }

    const payload = { phone: user.verified_phone, sub: user._id };
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }

  async findOrCreateByPhone(phone: string): Promise<any> {
    let user = await this.userModel.findOne({ phone });
    if (!user) {
      user = new this.userModel({ phone });
      await user.save();
    }
    return user;
  }

  async updateRefreshToken(userId: any, refreshToken: string) {
    await this.userModel.findByIdAndUpdate(userId, { refreshToken });
  }

  async findByRefreshToken(refreshToken: string): Promise<any | null> {
    return this.userModel.findOne({ refreshToken });
  }

  async findByOAuth(provider: string, providerId: string) {
    return this.userModel.findOne({ provider, providerId });
  }
  
  async createOAuthUser(profile: any) {
    const user = new this.userModel({
      provider: profile.provider,
      email: profile.email,
      username: profile.name,
    });
    return user.save();
  }

  async findAll() {
    const users = await this.userModel.find()
    console.log(users)
    return users;
  }
}
