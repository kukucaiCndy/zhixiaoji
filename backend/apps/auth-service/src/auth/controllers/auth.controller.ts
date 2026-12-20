import { Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthService } from '../services/auth.service';
import { MiniappLoginDto, TokenRefreshDto, AdminLoginDto } from '../dto/auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('认证授权')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('miniapp/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '微信小程序登录' })
  async miniappLogin(@Body() dto: MiniappLoginDto) {
    this.logger.log(`[miniappLogin] 收到登录请求 - code: ${dto.code ? dto.code.substring(0, 10) + '...' : '空'}`);
    try {
      const result = await this.authService.miniappLogin(dto.code);
      this.logger.log(`[miniappLogin] 登录成功`);
      return {
        code: 0,
        data: result,
        message: 'ok',
      };
    } catch (error) {
      this.logger.error(`[miniappLogin] 登录失败 - 错误: ${error instanceof Error ? error.message : String(error)}`);
      throw error;
    }
  }

  @Post('token/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新 Token' })
  async refreshToken(@Body() dto: TokenRefreshDto) {
    const result = await this.authService.refreshToken(dto.refreshToken);
    return {
      code: 0,
      data: result,
      message: 'ok',
    };
  }

  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '管理后台登录' })
  async adminLogin(@Body() dto: AdminLoginDto) {
    const result = await this.authService.adminLogin(dto.username, dto.password);
    return {
      code: 0,
      data: result,
      message: 'ok',
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: '退出登录' })
  async logout(@CurrentUser() user: any) {
    await this.authService.logout(user.userId, user.type);
    return {
      code: 0,
      data: null,
      message: 'ok',
    };
  }
}
