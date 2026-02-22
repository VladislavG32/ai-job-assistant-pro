import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('google/url')
  googleUrl() {
    // TODO: real Google OAuth consent URL generation
    return {
      provider: 'google',
      enabled: Boolean(process.env.GOOGLE_CLIENT_ID),
      message: 'Подключи реальный Google OAuth flow через passport-google-oauth20',
      callback: process.env.GOOGLE_CALLBACK_URL || null,
    };
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: { email: string }) {
    // TODO: issue password reset token + email queue
    return {
      ok: true,
      message: `Если email ${body.email} существует, ссылка на сброс будет отправлена`,
    };
  }

  @Post('reset-password')
  resetPassword(@Body() body: { token: string; newPassword: string }) {
    // TODO: validate reset token
    return { ok: true, message: 'Пароль обновлен (заглушка)', tokenPreview: body.token.slice(0, 6) };
  }

  @UseGuards(JwtAuthGuard)
  @Get('session')
  session(@Req() req: any) {
    return { user: req.user };
  }
}
