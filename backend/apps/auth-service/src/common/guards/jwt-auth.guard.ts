import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  handleRequest(err: any, user: any, info: any) {
    this.logger.log(`[JwtAuthGuard] 验证请求 - user: ${JSON.stringify(user)}, err: ${err?.message || '无'}, info: ${info?.message || '无'}`);

    if (err || !user) {
      this.logger.error(`[JwtAuthGuard] 验证失败 - 错误: ${err?.message || '用户未找到'}, info: ${info?.message || '无'}`);
      throw err || new UnauthorizedException('Token无效或过期');
    }
    this.logger.log(`[JwtAuthGuard] 验证成功 - userId: ${user.userId}`);
    return user;
  }
}
