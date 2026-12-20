import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(configService: ConfigService) {
    const jwtSecret = configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_SECRET 环境变量未配置，拒绝启动');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
    this.logger.log('[JwtStrategy] 初始化完成 - JWT_SECRET 已配置');
  }

  async validate(payload: any) {
    if (!payload.sub) {
      this.logger.error('[JwtStrategy] payload 中缺少 sub 字段');
      throw new UnauthorizedException('Token 格式错误');
    }

    const result = {
      userId: payload.sub,
      type: payload.type,
      role: payload.role,
    };
    this.logger.log(`[JwtStrategy] 验证成功 - userId: ${result.userId}`);
    return result;
  }
}
