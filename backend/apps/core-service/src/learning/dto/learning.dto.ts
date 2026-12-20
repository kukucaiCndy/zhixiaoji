import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt, Min, IsEnum, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { PathType } from '../entities/learning-path.entity';

// ========== 标记学习 ==========

export class MarkLearnedDto {
  @ApiPropertyOptional({ description: '学习时长（分钟）', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  studyMinutes?: number;
}

// ========== 学习进度查询 ==========

export class LearningProgressDto {
  @ApiPropertyOptional({ description: '知识体系 ID (subjectId)，不传返回全部' })
  @IsOptional()
  @IsUUID()
  subjectId?: string;
}

// ========== 学习日历查询 ==========

export class StudyCalendarQueryDto {
  @ApiProperty({ description: '查询月份，格式 YYYY-MM', example: '2026-06' })
  @IsString()
  @IsNotEmpty()
  month!: string;
}

// ========== 收藏查询 ==========

export class BookmarkQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  pageSize?: number;
}

// ========== 学习路径查询 ==========

export class LearningPathQueryDto {
  @ApiProperty({ description: '路径类型', enum: PathType })
  @IsEnum(PathType)
  pathType!: PathType;
}

// ========== 接口响应类型 ==========

/** 日历中每天的记录 */
export interface CalendarDay {
  date: string;
  lessonsCompleted: number;
  quizzesAnswered: number;
  quizCorrect: number;
  studyMinutes: number;
}

export interface LearningStats {
  totalStudyDays: number;
  totalLessonsCompleted: number;
  totalQuizzesAnswered: number;
  quizAccuracy: number; // 0-100
  streakDays: number; // 连续打卡天数
}

/** 学习进度（按知识体系维度） */
export interface SubjectProgress {
  subjectId: string;
  subjectName: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number; // 0-100
}

/** 章节进度（按 chapter 维度） */
export interface ChapterProgressItem {
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number; // 0-100
}

/** 续学入口 */
export interface ContinueLearning {
  lastLessonId: string | null;
  lastLessonTitle: string | null;
  lastSubjectId: string | null;
  lastSubjectName: string | null;
}

/** 学习路径项 */
export interface PathLessonItem {
  lessonId: string;
  lessonTitle: string;
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  knowledgePoint: string | null;
}
