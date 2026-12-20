import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { TokenService } from '../../src/auth/services/token.service';
import { RefreshToken } from '../../src/auth/entities/refresh-token.entity';

describe('TokenService', () => {
  let tokenService: TokenService;
  let jwtService: JwtService;
  let refreshTokenRepository: any;

  const mockRefreshTokenRecord = {
    id: 'rt-uuid',
    token: 'existing-refresh-token',
    userId: 'user-uuid-1',
    userType: 'user',
    expiresAt: new Date(Date.now() + 3600000),
    isRevoked: false,
    save: jest.fn(),
  };

  beforeEach(async () => {
    refreshTokenRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('signed-jwt-token'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              const config: Record<string, any> = {
                JWT_EXPIRES_IN: 7200,
                JWT_REFRESH_EXPIRES_IN: 2592000,
              };
              return config[key] ?? defaultValue;
            }),
          },
        },
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: refreshTokenRepository,
        },
      ],
    }).compile();

    tokenService = module.get<TokenService>(TokenService);
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('generateTokenPair', () => {
    it('应生成 accessToken 和 refreshToken', async () => {
      const crypto = require('crypto');
      jest.spyOn(crypto, 'randomBytes').mockReturnValue(Buffer.from('a'.repeat(48)));
      refreshTokenRepository.create.mockReturnValue(mockRefreshTokenRecord);
      refreshTokenRepository.save.mockResolvedValue(mockRefreshTokenRecord);

      const result = await tokenService.generateTokenPair('user-uuid-1', 'user');

      expect(result.accessToken).toBe('signed-jwt-token');
      expect(result.refreshToken).toBeDefined();
      expect(result.expiresIn).toBe(7200);
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: 'user-uuid-1',
        type: 'user',
        role: undefined,
      });
    });

    it('admin 登录时应携带 role', async () => {
      const crypto = require('crypto');
      jest.spyOn(crypto, 'randomBytes').mockReturnValue(Buffer.from('a'.repeat(48)));
      refreshTokenRepository.create.mockReturnValue(mockRefreshTokenRecord);
      refreshTokenRepository.save.mockResolvedValue(mockRefreshTokenRecord);

      await tokenService.generateTokenPair('admin-uuid', 'admin', 'super_admin');

      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: 'admin-uuid',
        type: 'admin',
        role: 'super_admin',
      });
    });
  });

  describe('refreshTokens', () => {
    it('应返回新的 token pair（有效且未过期的 refreshToken）', async () => {
      refreshTokenRepository.findOne.mockResolvedValue(mockRefreshTokenRecord);
      refreshTokenRepository.save.mockResolvedValue({ ...mockRefreshTokenRecord, isRevoked: true });

      const result = await tokenService.refreshTokens('existing-refresh-token');

      expect(result.accessToken).toBe('signed-jwt-token');
      expect(result.refreshToken).toBeDefined();
      expect(refreshTokenRepository.findOne).toHaveBeenCalledWith({
        where: { token: 'existing-refresh-token', isRevoked: false },
      });
    });

    it('应抛出异常（refreshToken 不存在或已吊销）', async () => {
      refreshTokenRepository.findOne.mockResolvedValue(null);

      await expect(tokenService.refreshTokens('invalid-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('应抛出异常（refreshToken 已过期）', async () => {
      const expiredRecord = {
        ...mockRefreshTokenRecord,
        expiresAt: new Date(Date.now() - 3600000),
      };
      refreshTokenRepository.findOne.mockResolvedValue(expiredRecord);

      await expect(tokenService.refreshTokens('expired-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('revokeAllUserTokens', () => {
    it('应吊销指定用户的所有 token', async () => {
      await tokenService.revokeAllUserTokens('user-uuid-1');

      expect(refreshTokenRepository.update).toHaveBeenCalledWith(
        { userId: 'user-uuid-1', isRevoked: false },
        { isRevoked: true },
      );
    });
  });
});
