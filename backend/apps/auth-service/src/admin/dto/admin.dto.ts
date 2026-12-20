import { IsString, IsOptional, IsIn, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserStatusDto {
  @ApiProperty({ description: '用户状态', enum: ['normal', 'disabled'] })
  @IsString()
  @IsIn(['normal', 'disabled'])
  status!: string;
}

export class AdminUserQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @ApiPropertyOptional({ description: '搜索关键词（昵称/ID）' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '筛选状态', enum: ['normal', 'disabled'] })
  @IsOptional()
  @IsString()
  @IsIn(['normal', 'disabled'])
  status?: string;

  @ApiPropertyOptional({ description: '筛选等级' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  level?: number;

  @ApiPropertyOptional({ description: '注册开始日期' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: '注册结束日期' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ description: '最后活跃开始日期' })
  @IsOptional()
  @IsString()
  lastActiveStartDate?: string;

  @ApiPropertyOptional({ description: '最后活跃结束日期' })
  @IsOptional()
  @IsString()
  lastActiveEndDate?: string;

  @ApiPropertyOptional({ description: '排序字段', default: 'createdAt', enum: ['createdAt', 'lastActiveAt', 'level', 'points', 'nickname'] })
  @IsOptional()
  @IsString()
  @IsIn(['createdAt', 'lastActiveAt', 'level', 'points', 'nickname'])
  sortBy?: string;

  @ApiPropertyOptional({ description: '排序方向', default: 'desc' })
  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}
