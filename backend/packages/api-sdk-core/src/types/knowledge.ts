// ========== 分类 (Category) ==========

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  status: 'visible' | 'hidden';
  subjectCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDetail extends Category {
  subjects: SubjectSummary[];
  subjectCount: number;
}

export interface CategoryQueryParams {
  status?: string;
}

// ========== 类目 (Subject) ==========

export interface SubjectSummary {
  id: string;
  name: string;
  icon: string | null;
  difficulty: string;
  sortOrder: number;
  status: string;
}

export interface Subject {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  categoryId: string;
  difficulty: string;
  sortOrder: number;
  status: 'draft' | 'published';
  chapterCount?: number;
  lessonCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectDetail extends Subject {
  chapters: ChapterSummary[];
  chapterCount: number;
  lessonCount: number;
}

export interface SubjectQueryParams {
  categoryId?: string;
  status?: string;
}

// ========== 章节 (Chapter) ==========

export interface ChapterSummary {
  id: string;
  title: string;
  sortOrder: number;
  unlockPoints: number;
}

export interface Chapter {
  id: string;
  title: string;
  description: string | null;
  goal: string | null;
  content: string | null;
  subjectId: string;
  sortOrder: number;
  unlockPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChapterDetail extends Chapter {
  lessons: LessonSummary[];
}

export interface ChapterQueryParams {
  subjectId?: string;
}

// ========== 小结 (Lesson) ==========

export interface LessonSummary {
  id: string;
  title: string;
  number: string | null;
  sortOrder: number;
  unlockPoints: number;
}

export interface Lesson {
  id: string;
  title: string;
  number: string | null;
  chapterId: string;
  knowledgePoint: string | null;
  sortOrder: number;
  unlockPoints: number;
  htmlUrl: string | null;
  latestHtmlContent: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LessonQueryParams {
  chapterId?: string;
}

// ========== 学习统计 ==========

export interface StudyStats {
  toLearn: number;
  toReview: number;
  mastered: number;
  accuracy: number;
}

export interface StudyProgressItem {
  categoryId: string;
  categoryName: string;
  totalLessons: number;
  completedLessons: number;
}

export interface RecommendationItem {
  id: string;
  title: string;
  icon: string;
  description?: string;
  type: 'subject' | 'chapter' | 'lesson';
  targetId: string;
}
