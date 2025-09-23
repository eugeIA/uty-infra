import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KeccelOtpClient {
  private readonly token: any;
  private readonly from: any;

  constructor(private configService: ConfigService) {
    this.token = this.configService.get<any>('OTP_TOKEN');
    this.from = this.configService.get<any>('OTP_FROM');
  }

  async sendCode(phone: string) {
    return axios.post('https://api.keccel.com/otp/generate.asp', {
      token: this.token,
      from: this.from,
      to: phone,
      message: "Votre code est: %OTP%",
    });
  }

  async verifyCode(phone: string, otp: string) {
    return axios.post('https://api.keccel.com/otp/validate.asp', {
      token: this.token,
      from: this.from,
      to: phone,
      otp: otp,
    });
  }
}