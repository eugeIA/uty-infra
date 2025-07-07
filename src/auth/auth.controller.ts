import { Controller, Post, Body, UseGuards, Res, Get, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Throttle } from '@nestjs/throttler';
import { Response, CookieOptions } from 'express';
import { RefreshJwtGuard } from './guards/jwt-refresh.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GetUser } from './decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
  private readonly accessTokenCookieOptions: CookieOptions;
  private readonly refreshTokenCookieOptions: CookieOptions;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    const isProduction = this.configService.get('NODE_ENV') === 'production';
    const commonCookieOptions: CookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
    };

    this.accessTokenCookieOptions = {
      ...commonCookieOptions,
      maxAge: 15 * 60 * 1000, // 15 minutes
    };

    this.refreshTokenCookieOptions = {
      ...commonCookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };
  }

  private setAuthCookies(res: Response, tokens: any): void {
    res.cookie('access_token', tokens.access_token, this.accessTokenCookieOptions);
    res.cookie('refresh_token', tokens.refresh_token, this.refreshTokenCookieOptions);
  }

  private clearAuthCookies(res: Response): void {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
  }

  @Post('request-otp')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async requestOtp(@Body('phone') phone: string) {
    return this.authService.sendOtp(phone);
  }

  @Post('verify-otp')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async verifyOtp(@Body() dto: { phone: string; otp: string }, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.verifyOtp(dto.phone, dto.otp);

    if (result.status === 'verified_and_logged_in') {
      this.setAuthCookies(res, result);
    }

    return result;
  }

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async register(
    @Body() dto: { phone: string; username: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.register(dto.phone, dto.username);
    this.setAuthCookies(res, tokens);
    return { message: 'enregistrement réussie' };
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async login(
    @Body() dto: { phone: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.login(dto.phone);
    this.setAuthCookies(res, tokens);
    return { message: 'connexion réussie' };
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async googleAuth(@Req() _req) {
    // Cette fonction initie le processus OAuth2 de Google.
    // Passport se charge de la redirection.
  }

  @Get('google/redirect')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(
    @GetUser() user: UserDocument,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.loginOAuth(user);
    this.setAuthCookies(res, tokens);
    // Vous devriez configurer cette URL de redirection dans vos variables d'environnement
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    res.redirect("/");
  }

  @Post('refresh')
  @UseGuards(RefreshJwtGuard)
  async refresh(@GetUser() user: UserDocument, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.authService.refreshTokens(user);
    this.setAuthCookies(res, tokens);
    return { message: 'Tokens rafraîchis' };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@GetUser() user: any, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(user._id.toString());
    this.clearAuthCookies(res);
    return { message: 'Déconnexion réussie' };
  }
}