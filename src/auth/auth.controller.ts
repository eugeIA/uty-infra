import { Controller, Post, Body,Get, Req, UseGuards, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('request-otp')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async requestOtp(@Body('phone') phone: string) {
    return this.authService.sendOtp(phone);
  }

  @Post('verify-otp')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async verifyOtp(@Body() dto: { phone: string; otp: string }) {
    return this.authService.verifyOtp(dto.phone, dto.otp);
  }

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async register(@Body() dto: { phone: string; username: string }) {
    return this.authService.register(dto.phone, dto.username);
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async login(@Body() dto: { phone: string }) {
    return this.authService.login(dto.phone);
  }
}