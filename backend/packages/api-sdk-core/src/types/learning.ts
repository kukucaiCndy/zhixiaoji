// ========== 学习统计 ==========

export interface LearningStats {
  totalStudyDays: number;
  totalLessonsCompleted: number;
  totalQuizzesAnswered: number;
  quizAccuracy: number;
  streakDays: number;
}

// ========== 学习进度（按章节维度） ==========

export interface ChapterProgressItem {
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number; // 0-100
}

// ========== 学习日历 ==========

export interface CalendarDay {
  date: string;
  lessonsCompleted: number;
  quizzesAnswered: number;
  quizCorrect: number;
  studyMinutes: number;
}

// ========== 续学入口 ==========

export interface ContinueLearning {
  lastLessonId: string | null;
  lastLessonTitle: string | null;
  lastSubjectId: string | null;
  lastSubjectName: string | null;
}

// ========== 收藏 ==========

export interface BookmarkItem {
  id: string;
  lessonId: string;
  lessonTitle: string;
  createdAt: string;
}

export interface BookmarkListData {
  items: BookmarkItem[];
  total: number;
  page: number;
  pageSize: number;
}

// ========== 学习路径 ==========

export type PathType = 'quick' | 'interest' | 'weakness';

export interface PathLessonItem {
  lessonId: string;
  lessonTitle: string;
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  knowledgePoint: string | null;
}

// ========== 请求参数 ==========

export interface MarkLearnedParams {
  studyMinutes?: number;
}

export interface StudyCalendarQueryParams {
  month: string;
}

export interface BookmarkQueryParams {
  page?: number;
  pageSize?: number;
}

export interface LearningPathQueryParams {
  pathType: PathType;
}
