import {
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcryptjs from 'bcryptjs';
import { User } from '../entities/user.entity';
import { AdminUser } from '../../admin/entities/admin-user.entity';
import { resolveFileUrl } from '../../common/utils/url.util';
import { TokenService } from './token.service';
import { WechatService } from './wechat.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
    private readonly tokenService: TokenService,
    private readonly wechatService: WechatService,
  ) {}

  async miniappLogin(code: string) {
    this.logger.log(`[miniappLogin] 开始处理 - code: ${code ? code.substring(0, 10) + '...' : '空'}`);

    const wechatResult = await this.wechatService.code2Session(code);
    this.logger.log(`[miniappLogin] 获取到微信用户信息 - openid: ${wechatResult.openid ? wechatResult.openid.substring(0, 10) + '...' : '空'}`);

    let user = await this.userRepository.findOne({
      where: { openid: wechatResult.openid },
    });
    this.logger.log(`[miniappLogin] 用户查询结果: ${user ? '已存在' : '新用户'}`);

    if (!user) {
      this.logger.log(`[miniappLogin] 创建新用户`);
      user = this.userRepository.create({
        openid: wechatResult.openid,
        unionid: wechatResult.unionid || null,
        lastActiveAt: new Date(),
      });
      await this.userRepository.save(user);
      this.logger.log(`[miniappLogin] 新用户创建成功 - userId: ${user.id}`);
    } else {
      user.lastActiveAt = new Date();
      await this.userRepository.save(user);
      this.logger.log(`[miniappLogin] 用户最后活跃时间已更新`);
    }

    const tokenPair = await this.tokenService.generateTokenPair(
      user.id,
      'user',
    );
    this.logger.log(`[miniappLogin] Token 生成成功`);

    return {
      ...tokenPair,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatarUrl: resolveFileUrl(user.avatarUrl),
      },
    };
  }

  async adminLogin(username: string, password: string) {
    const admin = await this.adminUserRepository.findOne({
      where: { username },
    });

    if (!admin) {
      throw new UnauthorizedException('账号或密码错误');
    }

    if (admin.status === 'disabled') {
      throw new UnauthorizedException('该账号已被禁用');
    }

    const isPasswordValid = await bcryptjs.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('账号或密码错误');
    }

    const tokenPair = await this.tokenService.generateTokenPair(
      admin.id,
      'admin',
      admin.role,
    );

    return {
      ...tokenPair,
      admin: {
        id: admin.id,
        username: admin.username,
        role: admin.role,
        createdAt: admin.createdAt.toISOString(),
      },
    };
  }

  async refreshToken(refreshTokenValue: string) {
    return this.tokenService.refreshTokens(refreshTokenValue);
  }

  async logout(userId: string, userType: 'user' | 'admin') {
    await this.tokenService.revokeAllUserTokens(userId, userType);
  }
}
