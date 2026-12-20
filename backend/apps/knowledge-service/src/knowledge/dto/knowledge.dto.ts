import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  MaxLength,
  IsEnum,
  IsArray,
  ArrayMinSize,
} from 'class-validator';

/** 分类可见状态 */
export enum CategoryStatus {
  VISIBLE = 'visible',
  HIDDEN = 'hidden',
}

/** 类目/小结发布状态 */
export enum PublishStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

// ========== 分类 (Category) DTOs ==========

export class CreateCategoryDto {
  @ApiProperty({ description: '分类名称', example: '编程语言' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  name!: string;

  @ApiPropertyOptional({ description: '图标（URL 或 SVG 代码）' })
  @IsOptional()
  @IsString()
  @MaxLength(65535)
  icon?: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '状态: visible/hidden', default: 'visible', enum: CategoryStatus })
  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ description: '分类名称' })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  name?: string;

  @ApiPropertyOptional({ description: '图标（URL 或 SVG 代码）' })
  @IsOptional()
  @IsString()
  @MaxLength(65535)
  icon?: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '状态: visible/hidden', enum: CategoryStatus })
  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;
}

export class CategoryQueryDto {
  @ApiPropertyOptional({ description: '状态筛选', enum: CategoryStatus })
  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;
}

// ========== 类目 (Subject) DTOs ==========

export class CreateSubjectDto {
  @ApiProperty({ description: '类目名称', example: 'Python' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  name!: string;

  @ApiPropertyOptional({ description: '图标（URL 或 SVG 代码）' })
  @IsOptional()
  @IsString()
  @MaxLength(65535)
  icon?: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '所属分类 ID' })
  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @ApiPropertyOptional({ description: '难度: beginner/intermediate/advanced', default: 'beginner' })
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '状态: draft/published', default: 'draft', enum: PublishStatus })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}

export class UpdateSubjectDto {
  @ApiPropertyOptional({ description: '类目名称' })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  name?: string;

  @ApiPropertyOptional({ description: '图标（URL 或 SVG 代码）' })
  @IsOptional()
  @IsString()
  @MaxLength(65535)
  icon?: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '所属分类 ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ description: '难度' })
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '状态', enum: PublishStatus })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}

export class SubjectQueryDto {
  @ApiPropertyOptional({ description: '按分类筛选' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ description: '状态筛选', enum: PublishStatus })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}

// ========== 章节 (Chapter) DTOs ==========

export class CreateChapterDto {
  @ApiProperty({ description: '章节标题', example: '1.Python简介' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  title!: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '教学目标' })
  @IsOptional()
  @IsString()
  goal?: string;

  @ApiPropertyOptional({ description: '章节内容' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: '所属类目 ID' })
  @IsString()
  @IsNotEmpty()
  subjectId!: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '解锁所需积分', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  unlockPoints?: number;
}

export class UpdateChapterDto {
  @ApiPropertyOptional({ description: '章节标题' })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  title?: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '教学目标' })
  @IsOptional()
  @IsString()
  goal?: string;

  @ApiPropertyOptional({ description: '章节内容' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ description: '所属类目 ID' })
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '解锁所需积分' })
  @IsOptional()
  @IsInt()
  @Min(0)
  unlockPoints?: number;
}

export class ChapterQueryDto {
  @ApiPropertyOptional({ description: '按类目筛选' })
  @IsOptional()
  @IsString()
  subjectId?: string;
}

export class ReorderChaptersDto {
  @ApiProperty({ description: '所属类目 ID' })
  @IsString()
  @IsNotEmpty()
  subjectId!: string;

  @ApiProperty({ description: '排序后的章节 ID 列表' })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  order!: string[];
}

// ========== 小结 (Lesson) DTOs ==========

export class CreateLessonDto {
  @ApiProperty({ description: '小结标题', example: '1.1 什么是Python' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  title!: string;

  @ApiPropertyOptional({ description: '小结编号', example: '1.1' })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  number?: string;

  @ApiProperty({ description: '所属章节 ID' })
  @IsString()
  @IsNotEmpty()
  chapterId!: string;

  @ApiPropertyOptional({ description: '知识点' })
  @IsOptional()
  @IsString()
  knowledgePoint?: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '解锁所需积分', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  unlockPoints?: number;
}

export class UpdateLessonDto {
  @ApiPropertyOptional({ description: '小结标题' })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  title?: string;

  @ApiPropertyOptional({ description: '小结编号' })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  number?: string;

  @ApiPropertyOptional({ description: '所属章节 ID' })
  @IsOptional()
  @IsString()
  chapterId?: string;

  @ApiPropertyOptional({ description: '知识点' })
  @IsOptional()
  @IsString()
  knowledgePoint?: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '解锁所需积分' })
  @IsOptional()
  @IsInt()
  @Min(0)
  unlockPoints?: number;
}

export class LessonQueryDto {
  @ApiPropertyOptional({ description: '按章节筛选' })
  @IsOptional()
  @IsString()
  chapterId?: string;
}

export class SaveLessonHtmlDto {
  @ApiProperty({ description: 'HTML 内容' })
  @IsString()
  @IsNotEmpty()
  htmlContent!: string;
}

export class ReorderLessonsDto {
  @ApiProperty({ description: '所属章节 ID' })
  @IsString()
  @IsNotEmpty()
  chapterId!: string;

  @ApiProperty({ description: '排序后的小结 ID 列表' })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  order!: string[];
}
