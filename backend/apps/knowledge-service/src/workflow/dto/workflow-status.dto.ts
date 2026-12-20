import { IsString, IsNotEmpty, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStatusDto {
  @ApiProperty({ description: '状态', enum: ['active', 'inactive', 'enabled', 'disabled'] })
  @IsString()
  @IsNotEmpty()
  status!: string;
}
