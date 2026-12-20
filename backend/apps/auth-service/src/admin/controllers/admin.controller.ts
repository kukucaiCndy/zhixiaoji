import { Controller, Get, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from '../services/admin.service';
import { UpdateUserStatusDto, AdminUserQueryDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('后台管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('auth/admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('me')
  @ApiOperation({ summary: '获取当前管理员信息' })
  async getAdminProfile(@CurrentUser() user: any) {
    const result = await this.adminService.getAdminProfile(user.userId);
    return {
      code: 0,
      data: result,
      message: 'ok',
    };
  }

  @Get('users')
  @Roles('super_admin', 'editor', 'viewer')
  @ApiOperation({ summary: '用户列表（分页）' })
  async getUsers(@Query() query: AdminUserQueryDto) {
    const result = await this.adminService.getUsers(query);
    return {
      code: 0,
      data: result,
      message: 'ok',
    };
  }

  @Patch('users/:userId/status')
  @Roles('super_admin')
  @ApiOperation({ summary: '禁用/启用用户' })
  async updateUserStatus(
    @Param('userId') userId: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    const result = await this.adminService.updateUserStatus(userId, dto.status);
    return {
      code: 0,
      data: result,
      message: 'ok',
    };
  }
}
