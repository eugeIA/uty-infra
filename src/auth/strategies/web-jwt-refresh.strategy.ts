import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { Injectable } from '@nestjs/common';

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor() {
    super({
       jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          const cookie = request.headers.cookie;
          // console.log('cookie', cookie);
          if (!cookie) {
            return null;
          }
          const refreshTokenCookie = cookie
            .split(';')
            .find((c) => c.trim().startsWith('refresh_token='));
          // console.log('refreshTokenCookie', refreshTokenCookie)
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

  validate(req: Request, payload: any) {
    let refreshToken: any;
    const authHeader = req.get('Authorization');
    const refreshTokenCookie = req.headers.cookie;

    if(refreshTokenCookie) {
      const refreshTokenCookieValue = refreshTokenCookie.split(';').find((c) => c.trim().startsWith('refresh_token='));
      if (refreshTokenCookieValue) {
        refreshToken = refreshTokenCookieValue.split('=')[1];
      }
    }
    if (!authHeader && !refreshTokenCookie) {
      throw new Error('Authorization header is missing');
    }
    
    refreshToken = authHeader?.replace('Bearer', '').trim();
    return { ...payload, refreshToken };
  }
}