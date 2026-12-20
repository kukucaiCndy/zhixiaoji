import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { AdminService } from '../../src/admin/services/admin.service';
import { User } from '../../src/auth/entities/user.entity';
import { AdminUser } from '../../src/admin/entities/admin-user.entity';

describe('AdminService', () => {
  let adminService: AdminService;
  let userRepository: any;
  let adminUserRepository: any;

  const mockAdmin = {
    id: 'admin-uuid-1',
    username: 'superadmin',
    role: 'super_admin',
    status: 'normal',
    createdAt: new Date('2026-01-01'),
  };

  const mockUsers = [
    {
      id: 'user-1',
      nickname: '用户A',
      avatarUrl: null,
      level: 3,
      points: 500,
      learnedCards: 45,
      status: 'normal',
      createdAt: new Date('2026-01-01'),
      lastActiveAt: new Date('2026-04-29'),
    },
    {
      id: 'user-2',
      nickname: '用户B',
      avatarUrl: null,
      level: 1,
      points: 100,
      learnedCards: 10,
      status: 'disabled',
      createdAt: new Date('2026-02-01'),
      lastActiveAt: null,
    },
  ];

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      save: jest.fn(),
    };
    adminUserRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepository,
        },
        {
          provide: getRepositoryToken(AdminUser),
          useValue: adminUserRepository,
        },
      ],
    }).compile();

    adminService = module.get<AdminService>(AdminService);
  });

  describe('getAdminProfile', () => {
    it('应返回管理员信息', async () => {
      adminUserRepository.findOne.mockResolvedValue(mockAdmin);

      const result = await adminService.getAdminProfile('admin-uuid-1');

      expect(result.username).toBe('superadmin');
      expect(result.role).toBe('super_admin');
    });

    it('应抛出异常（管理员不存在）', async () => {
      adminUserRepository.findOne.mockResolvedValue(null);

      await expect(adminService.getAdminProfile('nonexist')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getUsers', () => {
    it('应返回分页用户列表', async () => {
      userRepository.findAndCount.mockResolvedValue([mockUsers, 2]);

      const result = await adminService.getUsers({ page: 1, pageSize: 20 });

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(20);
    });

    it('应支持按关键词和状态筛选', async () => {
      userRepository.findAndCount.mockResolvedValue([[mockUsers[0]], 1]);

      const result = await adminService.getUsers({
        keyword: '用户A',
        status: 'normal',
        page: 1,
        pageSize: 20,
      });

      expect(result.items).toHaveLength(1);
      expect(result.items[0].nickname).toBe('用户A');
    });
  });

  describe('updateUserStatus', () => {
    it('应更新用户状态', async () => {
      userRepository.findOne.mockResolvedValue(mockUsers[0]);
      userRepository.save.mockImplementation((user: any) => Promise.resolve(user));

      const result = await adminService.updateUserStatus('user-1', 'disabled');

      expect(result.status).toBe('disabled');
    });

    it('应抛出异常（用户不存在）', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(adminService.updateUserStatus('nonexist', 'disabled')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
