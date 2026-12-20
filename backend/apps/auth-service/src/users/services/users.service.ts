import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { resolveFileUrl } from '../../common/utils/url.util';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findById(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return user;
  }

  async getProfile(id: string) {
    const user = await this.findById(id);
    return {
      id: user.id,
      nickname: user.nickname,
      avatarUrl: resolveFileUrl(user.avatarUrl),
      email: user.email,
      address: user.address,
      bio: user.bio,
      gender: user.gender,
      birthday: user.birthday ? new Date(user.birthday).toISOString().split('T')[0] : null,
      level: user.level,
      points: user.points,
      learnedCards: user.learnedCards,
      createdAt: user.createdAt.toISOString(),
      lastActiveAt: user.lastActiveAt?.toISOString() || null,
    };
  }

  async updateProfile(
    id: string,
    requesterId: string,
    data: {
      nickname?: string;
      avatarUrl?: string;
      email?: string;
      address?: string;
      bio?: string;
      gender?: string;
      birthday?: string;
    },
  ) {
    if (id !== requesterId) {
      throw new ForbiddenException('只能修改自己的信息');
    }

    return this.updateUserFields(id, data);
  }

  async internalUpdateAvatar(id: string, avatarUrl: string) {
    return this.updateUserFields(id, { avatarUrl });
  }

  private async updateUserFields(
    id: string,
    data: {
      nickname?: string;
      avatarUrl?: string;
      email?: string;
      address?: string;
      bio?: string;
      gender?: string;
      birthday?: string;
    },
  ) {
    const user = await this.findById(id);

    if (data.nickname !== undefined) {
      user.nickname = data.nickname;
    }
    if (data.avatarUrl !== undefined) {
      user.avatarUrl = data.avatarUrl;
    }
    if (data.email !== undefined) {
      user.email = data.email;
    }
    if (data.address !== undefined) {
      user.address = data.address;
    }
    if (data.bio !== undefined) {
      user.bio = data.bio;
    }
    if (data.gender !== undefined) {
      user.gender = data.gender;
    }
    if (data.birthday !== undefined) {
      user.birthday = data.birthday ? new Date(data.birthday) : null;
    }

    await this.userRepository.save(user);

    return {
      id: user.id,
      nickname: user.nickname,
      avatarUrl: resolveFileUrl(user.avatarUrl),
      email: user.email,
      address: user.address,
      bio: user.bio,
      gender: user.gender,
      birthday: user.birthday ? new Date(user.birthday).toISOString().split('T')[0] : null,
    };
  }
}