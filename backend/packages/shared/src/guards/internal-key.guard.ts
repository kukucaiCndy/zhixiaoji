import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * 内部服务密钥守卫
 * 通过 x-internal-key 请求头验证内部服务调用
 * 使用 timingSafeEqual 防止时序攻击
 */
@Injectable()
export class InternalKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const providedKey: string | undefined = request.headers['x-internal-key'];
    const expectedKey = this.configService.get<string>('INTERNAL_API_KEY', 'dev_internal_key_2024');

    if (!providedKey || !this.safeCompare(providedKey, expectedKey)) {
      throw new UnauthorizedException('Invalid internal key');
    }
    return true;
  }

  private safeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }
}
