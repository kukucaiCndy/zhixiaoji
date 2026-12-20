// 从 @zhixiaoji/api-sdk-core 重导出共享知识体系类型
export type {
  Category,
  CategoryDetail,
  CategoryQueryParams,
  SubjectSummary,
  Subject,
  SubjectDetail,
  SubjectQueryParams,
  ChapterSummary,
  Chapter,
  ChapterDetail,
  ChapterQueryParams,
  LessonSummary,
  Lesson,
  LessonQueryParams,
  StudyStats,
  StudyProgressItem,
  RecommendationItem,
} from '@zhixiaoji/api-sdk-core';

// ========== web 专有：CRUD 请求类型 ==========

export interface CreateCategoryRequest {
  name: string;
  icon?: string;
  description?: string;
  sortOrder?: number;
  status?: 'visible' | 'hidden';
}

export interface UpdateCategoryRequest {
  name?: string;
  icon?: string;
  description?: string;
  sortOrder?: number;
  status?: 'visible' | 'hidden';
}

export interface CreateSubjectRequest {
  name: string;
  icon?: string;
  description?: string;
  categoryId: string;
  difficulty?: string;
  sortOrder?: number;
  status?: 'draft' | 'published';
}

export interface UpdateSubjectRequest {
  name?: string;
  icon?: string;
  description?: string;
  categoryId?: string;
  difficulty?: string;
  sortOrder?: number;
  status?: 'draft' | 'published';
}

export interface CreateChapterRequest {
  title: string;
  description?: string;
  goal?: string;
  content?: string;
  subjectId: string;
  sortOrder?: number;
  unlockPoints?: number;
}

export interface UpdateChapterRequest {
  title?: string;
  description?: string;
  goal?: string;
  content?: string;
  subjectId?: string;
  sortOrder?: number;
  unlockPoints?: number;
}

export interface ReorderChaptersRequest {
  subjectId: string;
  order: string[];
}

export interface CreateLessonRequest {
  title: string;
  number?: string;
  chapterId: string;
  knowledgePoint?: string;
  sortOrder?: number;
  unlockPoints?: number;
}

export interface UpdateLessonRequest {
  title?: string;
  number?: string;
  chapterId?: string;
  knowledgePoint?: string;
  sortOrder?: number;
  unlockPoints?: number;
}

export interface ReorderLessonsRequest {
  chapterId: string;
  order: string[];
}

export interface SaveLessonHtmlRequest {
  htmlContent: string;
}

// ========== 配色方案 (ColorScheme) ==========

export interface ColorRef {
  hex: string;
  rgba: string;
  name: string;
  usage: string;
}

export interface GradientRef {
  name: string;
  css: string;
}

export interface WorkflowColorRef {
  hex: string;
  rgba: string;
}

export interface WorkflowInput {
  primary: WorkflowColorRef;
  secondary: WorkflowColorRef;
  success: WorkflowColorRef;
  warning: WorkflowColorRef;
  error: WorkflowColorRef;
  background: WorkflowColorRef;
  card: WorkflowColorRef;
  textPrimary: WorkflowColorRef;
  textSecondary: WorkflowColorRef;
  divider: WorkflowColorRef;
  primaryGradient: string;
  backgroundGradient: string;
  cardShadow: string;
}

export interface ColorScheme {
  id: string;
  schema: string;
  theme: string;
  description: string | null;
  colors: Record<string, ColorRef>;
  neutrals: Record<string, ColorRef>;
  gradients: Record<string, GradientRef>;
  shadows: Record<string, string>;
  applicationExamples: Record<string, any> | null;
  meta: Record<string, any> | null;
  workflowInput: WorkflowInput;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateColorSchemeRequest {
  schema: string;
  theme: string;
  description?: string;
  colors: Record<string, ColorRef>;
  neutrals: Record<string, ColorRef>;
  gradients: Record<string, GradientRef>;
  shadows: Record<string, string>;
  applicationExamples?: Record<string, any>;
  meta?: Record<string, any>;
  isDefault?: boolean;
}

export interface UpdateColorSchemeRequest {
  schema?: string;
  theme?: string;
  description?: string;
  colors?: Record<string, ColorRef>;
  neutrals?: Record<string, ColorRef>;
  gradients?: Record<string, GradientRef>;
  shadows?: Record<string, string>;
  applicationExamples?: Record<string, any>;
  meta?: Record<string, any>;
  isDefault?: boolean;
}

// ========== 题目 (Question) ==========

export interface QuestionOption {
  key: string;
  text: string;
}

export interface Question {
  id: string;
  type: 'single_choice' | 'multiple_choice' | 'true_false';
  content: string;
  options: QuestionOption[] | null;
  correctAnswer: string;
  explanation: string | null;
  difficulty: string;
  subjectId: string;
  chapterId: string;
  lessonId: string;
  sortOrder: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionQueryParams {
  page?: number;
  pageSize?: number;
  subjectId?: string;
  chapterId?: string;
  lessonId?: string;
  type?: 'single_choice' | 'multiple_choice' | 'true_false';
  difficulty?: string;
  keyword?: string;
}

export interface CreateQuestionRequest {
  type: 'single_choice' | 'multiple_choice' | 'true_false';
  content: string;
  options?: QuestionOption[];
  correctAnswer: string;
  explanation?: string;
  difficulty?: string;
  lessonId: string;
}

export interface UpdateQuestionRequest {
  type?: 'single_choice' | 'multiple_choice' | 'true_false';
  content?: string;
  options?: QuestionOption[];
  correctAnswer?: string;
  explanation?: string;
  difficulty?: string;
}
