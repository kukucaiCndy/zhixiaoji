import { IsString, IsOptional, Length, IsEmail, IsIn, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: '用户昵称' })
  @IsOptional()
  @IsString()
  @Length(1, 64)
  nickname?: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsEmail({}, { message: 'email 必须是有效的邮箱地址' })
  email?: string;

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  @Length(1, 256)
  address?: string;

  @ApiPropertyOptional({ description: '个性签名' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ description: '性别: male/female/other' })
  @IsOptional()
  @IsString()
  @IsIn(['male', 'female', 'other'], { message: 'gender 必须是 male、female 或 other' })
  gender?: string;

  @ApiPropertyOptional({ description: '生日: YYYY-MM-DD' })
  @IsOptional()
  @IsDateString({}, { message: 'birthday 必须是有效的日期格式 (YYYY-MM-DD)' })
  birthday?: string;
}
