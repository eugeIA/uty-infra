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

  async findOrCreateByPhone(phone: string, username: string): Promise<any> {
    let user = await this.userModel.findOne({ verified_phone: phone });
    if (!user) {
      user = new this.userModel({ 
        verified_phone: phone,
        username: username,
        provider: 'phone',
      });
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

  async register(createUserDto: CreateUserDto) {
    const { email, password } = createUserDto;
    
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });

    await user.save();
    return { message: 'User registered successfully' };
  }

  async login(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;
    const user = await this.userModel.findOne({ email });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user._id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async findAll() {
    const users = await this.userModel.find()
    console.log(users)
    return users;
  }
}
