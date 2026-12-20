import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { AdminUser } from '../entities/admin-user.entity';
import { resolveFileUrl } from '../../common/utils/url.util';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
  ) {}

  async getAdminProfile(adminId: string) {
    const admin = await this.adminUserRepository.findOne({ where: { id: adminId } });
    if (!admin) {
      throw new NotFoundException('管理员不存在');
    }
    return {
      id: admin.id,
      username: admin.username,
      role: admin.role,
      createdAt: admin.createdAt.toISOString(),
    };
  }

  async getUsers(query: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    status?: string;
    level?: number;
    startDate?: string;
    endDate?: string;
    lastActiveStartDate?: string;
    lastActiveEndDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = query.page || 1;
    const pageSize = query.pageSize || 20;
    const allowedSortFields = ['createdAt', 'lastActiveAt', 'level', 'points', 'nickname'];
    const sortBy = allowedSortFields.includes(query.sortBy || '') ? (query.sortBy as string) : 'createdAt';
    const sortOrder = query.sortOrder || 'desc';

    const where: any = {};

    if (query.keyword) {
      where.nickname = Like(`%${query.keyword}%`);
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.level) {
      where.level = query.level;
    }

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) {
        where.createdAt.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.createdAt.lte = new Date(query.endDate);
      }
    }

    if (query.lastActiveStartDate || query.lastActiveEndDate) {
      where.lastActiveAt = {};
      if (query.lastActiveStartDate) {
        where.lastActiveAt.gte = new Date(query.lastActiveStartDate);
      }
      if (query.lastActiveEndDate) {
        where.lastActiveAt.lte = new Date(query.lastActiveEndDate);
      }
    }

    const skip = (page - 1) * pageSize;

    const [users, total] = await this.userRepository.findAndCount({
      where,
      order: { [sortBy]: sortOrder },
      skip,
      take: pageSize,
    });

    const items = users.map((user) => ({
      id: user.id,
      nickname: user.nickname,
      avatarUrl: resolveFileUrl(user.avatarUrl),
      level: user.level,
      points: user.points,
      learnedCards: user.learnedCards,
      status: user.status,
      registeredAt: user.createdAt.toISOString(),
      lastActiveAt: user.lastActiveAt?.toISOString() || null,
    }));

    return { items, total, page, pageSize };
  }

  async updateUserStatus(userId: string, status: string) {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      throw new BadRequestException('无效的用户 ID 格式');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    user.status = status;
    await this.userRepository.save(user);

    return { id: user.id, status: user.status };
  }
}
