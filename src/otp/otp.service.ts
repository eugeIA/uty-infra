import { Inject, Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class OtpService {
  constructor(
    @Inject('OTP_CONFIG') 
    private readonly config: { token: string; from: string }
  ) {}

  async sendCode(phone: string) {
    return axios.post('https://api.keccel.com/otp/generate.asp', {
      token: this.config.token,
      from: this.config.from,
      to: phone
    });
  }
  
  async verifyCode(phone: string, otp: string) {
    return axios.post('https://api.keccel.com/otp/validate.asp', {
      token: this.config.token,
      from: this.config.from,
      to: phone,
      otp: otp,
    });
  }
}
