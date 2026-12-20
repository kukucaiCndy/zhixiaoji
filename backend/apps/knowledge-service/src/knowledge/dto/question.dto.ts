import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsNotEmpty,
  ValidateNested,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '@zhixiaoji/shared';
import { QuestionType } from '../entities/question.entity';

export class QuestionOptionDto {
  @ApiProperty({ description: '选项标识，如 A、B', example: 'A' })
  @IsString()
  @IsNotEmpty()
  key!: string;

  @ApiProperty({ description: '选项文本', example: '选项内容' })
  @IsString()
  @IsNotEmpty()
  text!: string;
}

export class CreateQuestionDto {
  @ApiProperty({ description: '题目类型', enum: QuestionType })
  @IsEnum(QuestionType)
  type!: QuestionType;

  @ApiProperty({ description: '题干内容' })
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiPropertyOptional({ description: '选项列表（单选/多选题使用）', type: [QuestionOptionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[] | null;

  @ApiProperty({ description: '正确答案' })
  @IsString()
  @MaxLength(512)
  correctAnswer!: string;

  @ApiPropertyOptional({ description: '答案解析' })
  @IsOptional()
  @IsString()
  explanation?: string | null;

  @ApiPropertyOptional({ description: '难度', default: 'medium' })
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiProperty({ description: '关联小节 ID' })
  @IsString()
  @IsNotEmpty()
  lessonId!: string;
}

export class UpdateQuestionDto {
  @ApiPropertyOptional({ description: '题目类型', enum: QuestionType })
  @IsOptional()
  @IsEnum(QuestionType)
  type?: QuestionType;

  @ApiPropertyOptional({ description: '题干内容' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  content?: string;

  @ApiPropertyOptional({ description: '选项列表', type: [QuestionOptionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[] | null;

  @ApiPropertyOptional({ description: '正确答案' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  correctAnswer?: string;

  @ApiPropertyOptional({ description: '答案解析' })
  @IsOptional()
  @IsString()
  explanation?: string | null;

  @ApiPropertyOptional({ description: '难度' })
  @IsOptional()
  @IsString()
  difficulty?: string;
}

export class QuestionQueryDto extends PaginationDto {
  @ApiPropertyOptional({ description: '类目 ID' })
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional({ description: '章节 ID' })
  @IsOptional()
  @IsString()
  chapterId?: string;

  @ApiPropertyOptional({ description: '小节 ID' })
  @IsOptional()
  @IsString()
  lessonId?: string;

  @ApiPropertyOptional({ description: '题目类型', enum: QuestionType })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: '难度' })
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiPropertyOptional({ description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;
}

export class UpdateQuestionStatusDto {
  @ApiProperty({ description: '状态', enum: ['draft', 'published'] })
  @IsString()
  @IsNotEmpty()
  status!: string;
}
