import {
  Controller,
  Patch,
  Param,
  Body,
  Headers,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { resolveFileUrl } from '../../common/utils/url.util';
import { verifyInternalKeySafe } from '@zhixiaoji/shared';

@ApiTags('内部接口')
@Controller('internal')
export class InternalUsersController {
  private readonly logger = new Logger(InternalUsersController.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  @Patch('users/:userId/avatar')
  @ApiOperation({ summary: '内部接口：更新用户头像（供 core-service 调用）' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatarUrl: { type: 'string', description: '头像 URL' },
      },
    },
  })
  async updateAvatar(
    @Param('userId') userId: string,
    @Body('avatarUrl') avatarUrl: string,
    @Headers('x-internal-key') internalKey: string,
  ) {
    this.logger.log(`[internal.updateAvatar] userId: ${userId}`);

    const expectedKey = this.configService.get<string>('INTERNAL_API_KEY', 'dev_internal_key_2024');
    if (!verifyInternalKeySafe(internalKey, expectedKey)) {
      this.logger.error('[internal.updateAvatar] 无效的内部密钥');
      throw new UnauthorizedException('Invalid internal key');
    }

    const user = await this.usersService.internalUpdateAvatar(userId, avatarUrl);

    this.logger.log(`[internal.updateAvatar] 头像已更新 - userId: ${userId}`);

    return {
      code: 0,
      data: {
        id: user.id,
        avatarUrl: resolveFileUrl(user.avatarUrl),
      },
      message: 'ok',
    };
  }
}
