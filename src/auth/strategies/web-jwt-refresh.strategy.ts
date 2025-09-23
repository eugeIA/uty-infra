import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';
import { UserDocument } from 'src/users/schemas/users.schema';

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  private readonly logger = new Logger(RefreshJwtStrategy.name);

  constructor(private usersService: UsersService) {
    super({
       jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          const cookie = request.headers.cookie;
          if (!cookie) {
            return null;
          }
          const refreshTokenCookie = cookie
            .split(';')
            .find((c) => c.trim().startsWith('refresh_token='));

          if (!refreshTokenCookie) {
            return null;
          }
          return refreshTokenCookie.split('=')[1];
        },
      ]),
      secretOrKey: process.env.JWT_REFRESH_SECRET || 'votre_refresh_secret',
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: { sub: string }): Promise<UserDocument> {
    this.logger.debug(`Validating refresh token for user: ${payload.sub}`);
    const refreshToken = req.cookies?.refresh_token;
    if (!refreshToken) {
      this.logger.warn(`Refresh token not found in cookies for user: ${payload.sub}`);
      throw new UnauthorizedException('Refresh token manquant ou invalide');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user || !user.refreshToken) {
      this.logger.warn(`Access denied for user ${payload.sub}: User or stored refresh token not found.`);
      throw new UnauthorizedException('Accès refusé. Session invalide.');
    }

    const isRefreshTokenMatching = await bcrypt.compare(refreshToken, user.refreshToken);

    if (!isRefreshTokenMatching) {
      this.logger.warn(`Access denied for user ${payload.sub}: Refresh token mismatch.`);
      throw new UnauthorizedException('Accès refusé. Les jetons ne correspondent pas.');
    }

    this.logger.log(`Refresh token validated successfully for user: ${user._id}`);
    return user;
  }
}