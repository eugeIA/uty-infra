import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
// import { KeccelOtpClient } from '../shared/keccel-otp.client';
import { OtpService } from 'src/otp/otp.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly otpClient: OtpService,
  ) {}

  async sendOtp(phone: string) {
    const response = await this.otpClient.sendCode(phone);

    console.log("send response:", response)
    return { 
      message: response.data,
      phone, 
      status: 'sent' 
    };
  }

  async verifyOtp(phone: string, otp: string) {
    const user = await this.usersService.findOne(phone)
    const response = await this.otpClient.verifyCode(phone, otp);

    console.log("veriify response:", response)
    return user ? { 
      access_token: this.jwtService.sign({ sub: user._id, phone: user.verified_phone }, { expiresIn: '15m' }),
      refresh_token: this.jwtService.sign({ sub: user._id, phone: user.verified_phone }, { expiresIn: '7d' })
    } : { 
          message: response.data,
          phone, 
          status: 'verified'
      };
  }

  async register(phone: string, username: string){
    console.log("register phone:", phone)
    console.log("register username:", username)
    return this.usersService.register(phone, username);
  }

  async login(phone: string){
    return this.usersService.login(phone);
  }

  async validateOAuthLogin(profile: any) {
    let user = await this.usersService.findByOAuth(profile.provider, profile.providerId);
    if (!user) {
      user = await this.usersService.createOAuthUser(profile);
    }
  
    const access_token = this.jwtService.sign({ sub: user._id, email: user.email }, { expiresIn: '15m' });
    const refresh_token = this.jwtService.sign({ sub: user._id, email: user.email }, { expiresIn: '7d' });
    await this.usersService.updateRefreshToken(user._id, refresh_token);
  
    return { access_token, refresh_token, user };
  }
  
  async refreshTokens(refresh_token: string) {
    const user = await this.usersService.findByRefreshToken(refresh_token);
    if (!user) throw new UnauthorizedException('Refresh token invalide');
  
    // Optionnel : vérifier la validité du JWT refresh_token (signature, expiration)
    const payload = this.jwtService.verify(refresh_token);
  
    const new_access_token = this.jwtService.sign({ sub: user._id, phone: user.phone }, { expiresIn: '15m' });
    const new_refresh_token = this.jwtService.sign({ sub: user._id, phone: user.phone }, { expiresIn: '7d' });
  
    await this.usersService.updateRefreshToken(user._id, new_refresh_token);
  
    return { access_token: new_access_token, refresh_token: new_refresh_token };
  }
}