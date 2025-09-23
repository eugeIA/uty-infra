
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from 'src/users/users.service';
import { Request } from 'express';
import { UserDocument } from 'src/users/schemas/users.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          const cookie = request.headers.cookie;
          // console.log('cookie', cookie);
          if (!cookie) {
            return null;
          }
          const accessTokenCookie = cookie
            .split(';')
            .find((c) => c.trim().startsWith('access_token='));
          // console.log('accessTokenCookie', accessTokenCookie)
          if (!accessTokenCookie) {
            return null;
          }
          return accessTokenCookie.split('=')[1];
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: { sub: string }): Promise<UserDocument> {
    this.logger.debug(`Validating JWT for user: ${payload.sub}`);
    const user = await this.usersService.findById(payload.sub);    
    if (!user) {
      this.logger.warn(`JWT validation failed: User ${payload.sub} not found.`);
      throw new UnauthorizedException('Token invalide ou expiré.');
    }
    return user;
  }
}
