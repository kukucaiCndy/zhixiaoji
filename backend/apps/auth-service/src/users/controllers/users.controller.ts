import { Controller, Get, Patch, Param, Body, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { UpdateUserDto } from '../dto/user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('用户信息')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('auth')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: '获取当前用户信息' })
  async getProfile(@CurrentUser() user: any) {
    this.logger.log(`[getProfile] 收到请求 - user: ${JSON.stringify(user)}`);
    try {
      const result = await this.usersService.getProfile(user.userId);
      this.logger.log(`[getProfile] 查询成功 - userId: ${user.userId}`);
      return {
        code: 0,
        data: result,
        message: 'ok',
      };
    } catch (error) {
      this.logger.error(`[getProfile] 查询失败 - userId: ${user.userId}, 错误: ${error instanceof Error ? error.message : String(error)}`);
      throw error;
    }
  }

  @Patch('users/:userId')
  @ApiOperation({ summary: '更新用户信息' })
  async updateProfile(
    @Param('userId') userId: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`[updateProfile] 收到请求 - userId: ${userId}, currentUser: ${user.userId}, dto: ${JSON.stringify(dto)}`);
    try {
      const result = await this.usersService.updateProfile(userId, user.userId, dto);
      this.logger.log(`[updateProfile] 更新成功 - userId: ${userId}`);
      return {
        code: 0,
        data: result,
        message: 'ok',
      };
    } catch (error) {
      this.logger.error(`[updateProfile] 更新失败 - userId: ${userId}, 错误: ${error instanceof Error ? error.message : String(error)}`);
      throw error;
    }
  }
}
