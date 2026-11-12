import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../../shared/decorators/public.decorator';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { RefreshTokenGuard } from '../../shared/guards/refresh-token.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Get('workspaces')
  async getWorkspaces() {
    return this.authService.getPublicWorkspaces();
  }

  @Public()
  @Get('invitation/:token')
  async getInvitation(@Param('token') token: string) {
    return this.authService.getInvitationByToken(token);
  }

  @Public()
  @Post('accept-invitation')
  @HttpCode(HttpStatus.OK)
  async acceptInvitation(@Body() body: any) {
    return this.authService.acceptInvitation(body);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: any) {
    const cleanEmail = body?.email?.trim();
    const user = await this.authService.validateUser(cleanEmail, body?.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }
    return this.authService.login(user, {
      portal: body.portal,
      tenantId: body.tenantId,
      tenantSlug: body.tenantSlug,
    });
  }

  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: any, @CurrentUser() user: any) {
    return this.authService.refresh(user, user.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: any, @CurrentUser() user: any, @Body() body: any) {
    const token =
      body?.refreshToken ||
      req.cookies?.refreshToken ||
      req.headers.authorization?.replace('Bearer ', '').trim();
    await this.authService.logout(user.id, token);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() user: any) {
    return this.authService.getProfile(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('mfa/setup')
  async setupMfa(@CurrentUser() user: any) {
    return this.authService.generateMfaSecret(user.id, user.email);
  }

  @UseGuards(JwtAuthGuard)
  @Post('mfa/verify')
  @HttpCode(HttpStatus.OK)
  async verifyMfa(@CurrentUser() user: any, @Body() body: any) {
    const isValid = await this.authService.verifyMfaCode(user.id, body.code);
    if (!isValid) {
      throw new UnauthorizedException('Invalid MFA token code.');
    }
    // Return new active tokens now that MFA verification is complete
    return this.authService.generateTokens(user);
  }
}
