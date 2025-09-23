import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OtpService } from './otp.service';

@Module({
  imports: [ConfigModule], // Import nécessaire
  providers: [
    {
      provide: 'OTP_CONFIG',
      useFactory: (config: ConfigService) => ({
        token: config.getOrThrow<string>('OTP_TOKEN'), // Force la présence
        from: config.get<string>('OTP_FROM', 'default_value') // Valeur par défaut
      }),
      inject: [ConfigService],
    },
    OtpService
  ],
  exports: [OtpService]
})
export class OtpModule {}