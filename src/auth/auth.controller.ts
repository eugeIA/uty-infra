import { Controller, Post, Body, UseGuards, Res, Get, Req, Patch, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Throttle } from '@nestjs/throttler';
import { Request, Response, CookieOptions } from 'express';
import { RefreshJwtGuard } from './guards/jwt-refresh.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GetUser } from './decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { URL } from 'url';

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
      maxAge: 2 * 60 * 60 * 1000, // 60 minutes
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

  // @@AuthGuard
  // async getProfile() {

  // }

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
    return tokens;
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60 } })
  async login(
    @Body() dto: { phone: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.login(dto.phone);
    this.setAuthCookies(res, tokens);
    return tokens;
  }

  @Patch('fcm-token')
  @UseGuards(JwtAuthGuard)
  updateFcmToken(
    @GetUser() user: any,
    @Body('fcmToken') fcmToken: string,
  ) {
    return this.authService.updateFcmToken(user._id.toString(), fcmToken);
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async googleAuth(@Req() _req: Request) {
    // Cette fonction initie le processus OAuth2 de Google. Passport se charge de la redirection.
    // Le client (web ou mobile) doit ajouter un paramètre de requête `state`
    // à cette requête, par ex., /auth/google?state=web ou /auth/google?state=mobile
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(
    @GetUser() user: UserDocument,
    @Res({ passthrough: true }) res: Response,
    @Req() req: Request,
  ) {
    const tokens = await this.authService.loginOAuth(user);
    this.setAuthCookies(res, tokens);

    const state = req.query.state as string;

    if (state === 'mobile') {
      // Pour une application mobile, on redirige vers un "deep link" avec les jetons.
      const mobileRedirectUrl = this.configService.get<string>('MOBILE_APP_DEEP_LINK');
      const redirectUrl = new URL(mobileRedirectUrl || "");
      redirectUrl.searchParams.set('access_token', tokens.access_token);
      redirectUrl.searchParams.set('refresh_token', tokens.refresh_token);
      return res.redirect(redirectUrl.toString());
    }

    // Pour une application web, on redirige vers une page de succès. Les jetons sont dans les cookies.
    const webRedirectUrl = this.configService.get<string>('WEB_APP_REDIRECT_URI');
    const redirectUrl: any = new URL(webRedirectUrl || "http://localhost:3000");
    // redirectUrl.searchParams.set('access_token', tokens.access_token);
    // redirectUrl.searchParams.set('refresh_token', tokens.refresh_token);

    res.redirect(redirectUrl);

  }

  @Post('refresh/accessToken')
  @UseGuards(RefreshJwtGuard)
  async refresh(
    @GetUser() user: UserDocument,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {

    console.log('refreshing tokens...');
    // Récupère l'ancien accessToken depuis les cookies
    const oldAccessToken = req.cookies?.access_token;

    if (!oldAccessToken) {
      throw new UnauthorizedException('Ancien access token manquant.');
    }
    
    // Vérifie et génère de nouveaux tokens
    const tokens = await this.authService.refreshTokens(
      user, 
      oldAccessToken // Passer l'ancien token pour vérification
    );

    this.setAuthCookies(res, tokens);
    return { message: 'Tokens rafraîchis avec succès' };
  }

  // @Post('refresh')
  // @UseGuards(RefreshJwtGuard)
  // async refresh(@GetUser() user: UserDocument, @Res({ passthrough: true }) res: Response) {
  //   const tokens = await this.authService.refreshTokens(user);
  //   this.setAuthCookies(res, tokens);
  //   return { message: 'success' };
  // }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@GetUser() user: any, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(user._id.toString());
    this.clearAuthCookies(res);
    return { message: 'Déconnexion réussie' };
  }
}