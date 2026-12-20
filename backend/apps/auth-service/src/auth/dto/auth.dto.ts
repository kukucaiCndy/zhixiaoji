import { IsString, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MiniappLoginDto {
  @ApiProperty({ description: '微信临时登录凭证' })
  @IsString()
  @IsNotEmpty()
  code!: string;
}

export class TokenRefreshDto {
  @ApiProperty({ description: 'Refresh Token' })
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class AdminLoginDto {
  @ApiProperty({ description: '管理员用户名' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 64)
  username!: string;

  @ApiProperty({ description: '管理员密码' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 128)
  password!: string;
}
