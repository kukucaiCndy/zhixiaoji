import type { HttpClient } from '../client/http-client';
import type { ApiResponse } from '../types/common';
import type {
  LearningStats,
  ChapterProgressItem,
  CalendarDay,
  ContinueLearning,
  BookmarkItem,
  BookmarkListData,
  PathLessonItem,
  MarkLearnedParams,
  StudyCalendarQueryParams,
  BookmarkQueryParams,
  LearningPathQueryParams,
} from '../types/learning';
import {
  validateRequired,
  validateUuid,
  validateString,
  combineValidations,
} from '../utils/validator';
import { assertValidation, wrapApiError } from '../utils/error';

export class LearningApi {
  constructor(private readonly client: HttpClient) {}

  // ===== 标记学习 =====

  async markLearned(lessonId: string, studyMinutes?: number): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(
      validateRequired(lessonId, 'lessonId'),
      validateUuid(lessonId, 'lessonId'),
    ));
    try {
      return await this.client.post(`/learning/lessons/${lessonId}/learn`, { studyMinutes: studyMinutes || 0 });
    } catch (error) {
      return wrapApiError(error, 'POST', `/learning/lessons/${lessonId}/learn`);
    }
  }

  // ===== 收藏 =====

  async toggleBookmark(lessonId: string): Promise<ApiResponse<{ bookmarked: boolean }>> {
    assertValidation(combineValidations(
      validateRequired(lessonId, 'lessonId'),
      validateUuid(lessonId, 'lessonId'),
    ));
    try {
      return await this.client.post(`/learning/lessons/${lessonId}/bookmark`);
    } catch (error) {
      return wrapApiError(error, 'POST', `/learning/lessons/${lessonId}/bookmark`);
    }
  }

  async listBookmarks(params?: BookmarkQueryParams): Promise<ApiResponse<BookmarkListData>> {
    try {
      return await this.client.get('/learning/bookmarks', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/learning/bookmarks');
    }
  }

  // ===== 学习进度 =====

  async getProgress(subjectId?: string): Promise<ApiResponse<ChapterProgressItem[]>> {
    try {
      const params = subjectId ? { subjectId } : undefined;
      return await this.client.get('/learning/progress', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/learning/progress');
    }
  }

  // ===== 学习日历 =====

  async getCalendar(month: string): Promise<ApiResponse<CalendarDay[]>> {
    assertValidation(combineValidations(
      validateRequired(month, 'month'),
      validateString(month, 'month', 7, 7),
    ));
    try {
      return await this.client.get('/learning/calendar', { month });
    } catch (error) {
      return wrapApiError(error, 'GET', '/learning/calendar');
    }
  }

  // ===== 学习统计 =====

  async getStats(): Promise<ApiResponse<LearningStats>> {
    try {
      return await this.client.get('/learning/stats');
    } catch (error) {
      return wrapApiError(error, 'GET', '/learning/stats');
    }
  }

  // ===== 续学入口 =====

  async getContinueLearning(): Promise<ApiResponse<ContinueLearning>> {
    try {
      return await this.client.get('/learning/continue');
    } catch (error) {
      return wrapApiError(error, 'GET', '/learning/continue');
    }
  }

  // ===== 学习路径 =====

  async getLearningPath(pathType: string): Promise<ApiResponse<PathLessonItem[]>> {
    assertValidation(combineValidations(
      validateRequired(pathType, 'pathType'),
    ));
    try {
      return await this.client.get('/learning/paths', { pathType });
    } catch (error) {
      return wrapApiError(error, 'GET', '/learning/paths');
    }
  }
}
