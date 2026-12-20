import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuthService } from '../../src/auth/services/auth.service';
import { TokenService } from '../../src/auth/services/token.service';
import { WechatService } from '../../src/auth/services/wechat.service';
import { User } from '../../src/auth/entities/user.entity';
import { AdminUser } from '../../src/admin/entities/admin-user.entity';

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: Repository<User>;
  let adminUserRepository: Repository<AdminUser>;
  let tokenService: TokenService;
  let wechatService: WechatService;

  const mockUser = {
    id: 'user-uuid-1',
    openid: 'wx-openid-123',
    nickname: null,
    avatarUrl: null,
    status: 'normal',
    lastActiveAt: null,
    save: jest.fn(),
  } as any;

  const mockAdmin = {
    id: 'admin-uuid-1',
    username: 'admin',
    passwordHash: '$2a$10$hashedpassword',
    role: 'super_admin',
    status: 'normal',
    save: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(AdminUser),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: TokenService,
          useValue: {
            generateTokenPair: jest.fn(),
            refreshTokens: jest.fn(),
            revokeAllUserTokens: jest.fn(),
          },
        },
        {
          provide: WechatService,
          useValue: {
            code2Session: jest.fn(),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    userRepository = module.get(getRepositoryToken(User));
    adminUserRepository = module.get(getRepositoryToken(AdminUser));
    tokenService = module.get<TokenService>(TokenService);
    wechatService = module.get<WechatService>(WechatService);
  });

  describe('miniappLogin', () => {
    const mockWechatResult = { openid: 'wx-openid-123', unionid: 'wx-unionid', sessionKey: 'sk' };

    it('应返回 tokenPair + user（新用户注册）', async () => {
      jest.spyOn(wechatService, 'code2Session').mockResolvedValue(mockWechatResult);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(userRepository, 'create').mockReturnValue(mockUser);
      jest.spyOn(userRepository, 'save').mockResolvedValue(mockUser);
      jest.spyOn(tokenService, 'generateTokenPair').mockResolvedValue({
        accessToken: 'jwt-token',
        refreshToken: 'rt-token',
        expiresIn: 7200,
      });

      const result = await authService.miniappLogin('wx-code');

      expect(result.accessToken).toBe('jwt-token');
      expect(result.refreshToken).toBe('rt-token');
      expect(result.user.id).toBe('user-uuid-1');
      expect(wechatService.code2Session).toHaveBeenCalledWith('wx-code');
      expect(userRepository.create).toHaveBeenCalledWith({
        openid: 'wx-openid-123',
        unionid: 'wx-unionid',
      });
    });

    it('应返回 tokenPair（已有用户登录）', async () => {
      jest.spyOn(wechatService, 'code2Session').mockResolvedValue(mockWechatResult);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser);
      jest.spyOn(tokenService, 'generateTokenPair').mockResolvedValue({
        accessToken: 'jwt-token',
        refreshToken: 'rt-token',
        expiresIn: 7200,
      });

      const result = await authService.miniappLogin('wx-code');

      expect(result.accessToken).toBe('jwt-token');
      expect(result.user.id).toBe('user-uuid-1');
      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('adminLogin', () => {
    it('应返回 tokenPair + admin 信息（正确密码）', async () => {
      const bcryptjs = require('bcryptjs');
      jest.spyOn(adminUserRepository, 'findOne').mockResolvedValue(mockAdmin);
      jest.spyOn(bcryptjs, 'compare').mockResolvedValue(true);
      jest.spyOn(tokenService, 'generateTokenPair').mockResolvedValue({
        accessToken: 'admin-jwt',
        refreshToken: 'admin-rt',
        expiresIn: 7200,
      });

      const result = await authService.adminLogin('admin', 'password123');

      expect(result.accessToken).toBe('admin-jwt');
      expect(result.admin.username).toBe('admin');
      expect(result.admin.role).toBe('super_admin');
    });

    it('应抛出异常（密码错误）', async () => {
      const bcryptjs = require('bcryptjs');
      jest.spyOn(adminUserRepository, 'findOne').mockResolvedValue(mockAdmin);
      jest.spyOn(bcryptjs, 'compare').mockResolvedValue(false);

      await expect(authService.adminLogin('admin', 'wrongpass')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('应抛出异常（管理员不存在）', async () => {
      jest.spyOn(adminUserRepository, 'findOne').mockResolvedValue(null);

      await expect(authService.adminLogin('nonexist', 'password')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('logout', () => {
    it('应吊销用户所有 Refresh Token', async () => {
      await authService.logout('user-uuid-1', 'user');

      expect(tokenService.revokeAllUserTokens).toHaveBeenCalledWith('user-uuid-1');
    });
  });
});
