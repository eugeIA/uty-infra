// src/auth/strategies/jwt-cookie.strategy.ts
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class JwtCookieStrategy extends PassportStrategy(Strategy, 'jwt-cookie') {
  private readonly logger = new Logger(JwtCookieStrategy.name);

  constructor(private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([(request: Request) => {
        // console.log(request.headers.cookie)
        // Extraction depuis les cookies
        const cookie = request.headers.cookie;
        if (!cookie) return null;

        // Trouve le cookie 'access_token'
        const tokenCookie = cookie
          .split(';')
          .find(c => c.trim().startsWith('access_token='));
        
        // console.log('token', tokenCookie)
        
        return tokenCookie ? tokenCookie.split('=')[1] : null;
      }]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'votre_secret_jwt',
    });
  }

  async validate(payload: any) {
    this.logger.debug(`Validating JWT from cookie for user: ${payload.sub}`);

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      this.logger.warn(`JWT cookie validation failed: User ${payload.sub} not found.`);
      throw new UnauthorizedException('Identifiants invalides');
    }
    return user;
  }
}