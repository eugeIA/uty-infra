import { Injectable, UnauthorizedException, NotFoundException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
// import { KeccelOtpClient } from '../shared/keccel-otp.client';
import { OtpService } from 'src/otp/otp.service';
import * as bcrypt from 'bcrypt';
import { UserDocument } from 'src/users/schemas/users.schema';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly otpClient: OtpService,
    private eventEmitter: EventEmitter2,
  ) {}

  private async _generateTokens(user: any) {
    const payload = { sub: user._id, phone: user.verified_phone || user.phone };
    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET || 'your_access_secret',
        expiresIn: '2h',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret',
        expiresIn: '7d',
      }),
    ]);

    // Hacher le jeton de rafraîchissement avant de le stocker
    const salt = await bcrypt.genSalt();
    const hashedRefreshToken = await bcrypt.hash(refresh_token, salt);
    await this.usersService.updateRefreshToken(user._id.toString(), hashedRefreshToken);

    return {
      access_token,
      refresh_token,
    };
  }

  async sendOtp(phone: string) {
    let formattedPhone = phone;

    if (phone.startsWith('0')) {
      formattedPhone = '243' + phone.slice(1);
    } else if (!phone.startsWith('243')) {
      formattedPhone = '243' + phone;
    }

    const response = await this.otpClient.sendCode(formattedPhone);

    this.logger.log(`OTP sent to ${formattedPhone}. Response status: ${response.data.status}`);
    return { 
      message: response.data.description,
      phone, 
      status: response.data.status 
    };
  }

  async verifyOtp(phone: string, otp: string) {
    const response = await this.otpClient.verifyCode(phone, otp);

    // En supposant que le statut de succès est 'VALID' ou similaire.
    if (response?.data?.statusOTP === 'INVALID' || !response?.data?.statusOTP) { // Ceci dépend de l'implémentation de otpClient
      throw new UnauthorizedException('Code OTP invalide.');
    }

    const user = await this.usersService.findOne(phone);
    if (user) {
      this.logger.log(`User with phone ${phone} found after OTP verification. Logging in.`);
      const tokens = await this._generateTokens(user);
      return { tokens: tokens, status: 'verified_and_logged_in' };
    }

    this.logger.log(`OTP for phone ${phone} verified, but no user found. Proceeding to registration.`);
    return { 
      phone, 
      status: response.data.statusOTP
    };
  }

  async register(phone: string, username: string){
    this.logger.log(`Registering new user with phone: ${phone} and username: ${username}`);
    const user = await this.usersService.register(phone, username);
    return this._generateTokens(user);
  }

  async login(phone: string){
    this.logger.log(`Login attempt for phone: ${phone}`);
    const user = await this.usersService.findOne(phone);
    if (!user) {
      this.logger.warn(`Login failed: User with phone ${phone} not found.`);
      throw new NotFoundException(`Utilisateur avec le téléphone ${phone} non trouvé.`);
    }
    this.eventEmitter.emit('auth.login', {
      userId: user._id.toString(),
      method: 'phone',
      timestamp: new Date(),
    });
    return this._generateTokens(user);
    this.logger.log(`Login successful for user: ${user._id}`);
  }

  async validateOAuthUser(profile: { provider: any; email: any; image: any; name: string, googleId: any }): Promise<UserDocument> {
    let user = await this.usersService.findByOAuth(profile.provider, profile.googleId);
    if (!user) {
      user = await this.usersService.createOAuthUser(profile);
    }
    return user;
  }

  async loginOAuth(user: any) {
    this.eventEmitter.emit('auth.login', {
      userId: user._id.toString(),
      method: 'google',
      timestamp: new Date(),
    });
    return this._generateTokens(user);
  }

  async refreshTokens(user: any, oldAccessToken: string) {
    this.logger.log(`Refreshing tokens for user: ${user._id}`);
    // Le RefreshJwtGuard a déjà validé l'utilisateur et son refresh token (y compris la correspondance avec la BDD).

    // 1. (Optionnel mais recommandé) Vérifier que l'ancien accessToken correspond bien à l'utilisateur.
    //    C'est une mesure de sécurité supplémentaire ("token binding").
    const oldPayload = await this.validateTokenStructure(oldAccessToken);
    
    if (oldPayload.sub !== user._id.toString()) {
      throw new UnauthorizedException('Token mismatch');
    }

    // 2. Générer de nouveaux tokens
    return this._generateTokens(user);
  }

  private async validateTokenStructure(token: string) {
    try {
      return this.jwtService.verify(token, {
        ignoreExpiration: true, // Ignore l'expiration mais vérifie la signature
        secret: process.env.JWT_ACCESS_SECRET
      });
    } catch (e) {
      throw new UnauthorizedException('Invalid token structure');
    }
  }

  async logout(userId: string) {
    this.logger.log(`User ${userId} logging out.`);
    this.eventEmitter.emit('auth.logout', {
      userId: userId,
      timestamp: new Date(),
    });
    return this.usersService.updateRefreshToken(userId, null);
  }

  async updateFcmToken(userId: string, fcmToken: string) {
    return this.usersService.updateFcmToken(userId, fcmToken);
  }
}