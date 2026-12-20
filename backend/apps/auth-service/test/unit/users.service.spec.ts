import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { UsersService } from '../../src/users/services/users.service';
import { User } from '../../src/auth/entities/user.entity';

describe('UsersService', () => {
  let usersService: UsersService;
  let userRepository: any;

  const mockUser = {
    id: 'user-uuid-1',
    nickname: '测试用户',
    avatarUrl: 'https://example.com/avatar.png',
    level: 1,
    points: 0,
    learnedCards: 0,
    status: 'normal',
    createdAt: new Date('2026-01-01'),
    lastActiveAt: new Date('2026-04-29'),
    save: jest.fn(),
  };

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepository,
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
  });

  describe('getProfile', () => {
    it('应返回用户信息（含等级/积分/已学卡片数）', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await usersService.getProfile('user-uuid-1');

      expect(result.id).toBe('user-uuid-1');
      expect(result.nickname).toBe('测试用户');
      expect(result.level).toBe(1);
      expect(result.points).toBe(0);
      expect(result.learnedCards).toBe(0);
      expect(result.createdAt).toBeDefined();
      expect(result.lastActiveAt).toBeDefined();
    });

    it('应抛出异常（用户不存在）', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(usersService.getProfile('nonexist')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateProfile', () => {
    it('应更新用户昵称', async () => {
      userRepository.findOne.mockResolvedValue({ ...mockUser });
      userRepository.save.mockImplementation((user: any) => Promise.resolve(user));

      const result = await usersService.updateProfile('user-uuid-1', 'user-uuid-1', {
        nickname: '新昵称',
      });

      expect(result.nickname).toBe('新昵称');
    });

    it('应抛出异常（修改他人信息）', async () => {
      await expect(
        usersService.updateProfile('user-uuid-1', 'other-user-id', {
          nickname: '新昵称',
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
