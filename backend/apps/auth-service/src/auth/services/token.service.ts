import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import { RefreshToken } from '../entities/refresh-token.entity';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async generateTokenPair(
    userId: string,
    userType: 'user' | 'admin',
    role?: string,
  ) {
    const payload = {
      sub: userId,
      type: userType,
      role,
    };

    const accessToken = this.jwtService.sign(payload);
    const expiresInStr = this.configService.get<string>('JWT_EXPIRES_IN', '7200s');
    const expiresIn = this.parseDurationToSeconds(expiresInStr);

    const refreshTokenValue = crypto.randomBytes(48).toString('hex');
    const refreshExpiresInStr = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '30d',
    );
    const refreshExpiresIn = this.parseDurationToSeconds(refreshExpiresInStr);

    const refreshToken = this.refreshTokenRepository.create({
      token: refreshTokenValue,
      userId,
      userType,
      expiresAt: new Date(Date.now() + refreshExpiresIn * 1000),
    });
    await this.refreshTokenRepository.save(refreshToken);

    return {
      accessToken,
      refreshToken: refreshTokenValue,
      expiresIn,
    };
  }

  async refreshTokens(refreshTokenValue: string) {
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { token: refreshTokenValue, isRevoked: false },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Refresh Token 无效或已过期');
    }

    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh Token 已过期');
    }

    tokenRecord.isRevoked = true;
    await this.refreshTokenRepository.save(tokenRecord);

    return this.generateTokenPair(
      tokenRecord.userId,
      tokenRecord.userType as 'user' | 'admin',
    );
  }

  async revokeAllUserTokens(userId: string, userType?: string) {
    const where: any = { userId, isRevoked: false };
    if (userType) {
      where.userType = userType;
    }
    await this.refreshTokenRepository.update(
      where,
      { isRevoked: true },
    );
  }

  async revokeToken(refreshTokenValue: string) {
    await this.refreshTokenRepository.update(
      { token: refreshTokenValue },
      { isRevoked: true },
    );
  }

  /** 将时间字符串（如 '7200s', '2h', '30d'）解析为秒数 */
  private parseDurationToSeconds(duration: string | number): number {
    if (typeof duration === 'number') return duration;
    const match = duration.match(/^(\d+)([smhd])?$/);
    if (!match) return 7200;
    const value = parseInt(match[1], 10);
    const unit = match[2] || 's';
    const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return value * (multipliers[unit] || 1);
  }
}
