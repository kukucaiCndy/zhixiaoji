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
  LearningPathQueryParams,
} from '../types/learning';

const MINIPROGRAM_HEADERS = { 'x-client-type': 'miniprogram' };

export class LearningApi {
  constructor(private readonly client: HttpClient) {}

  async markLearned(lessonId: string, studyMinutes?: number): Promise<ApiResponse<null>> {
    return this.client.post(`/learning/lessons/${lessonId}/learn`, { studyMinutes: studyMinutes || 0 });
  }

  async toggleBookmark(lessonId: string): Promise<ApiResponse<{ bookmarked: boolean }>> {
    return this.client.post(`/learning/lessons/${lessonId}/bookmark`);
  }

  async listBookmarks(params?: { page?: number; pageSize?: number }): Promise<ApiResponse<BookmarkListData>> {
    return this.client.get('/learning/bookmarks', params as Record<string, any>, MINIPROGRAM_HEADERS);
  }

  async getProgress(subjectId?: string): Promise<ApiResponse<ChapterProgressItem[]>> {
    var params = subjectId ? { subjectId } : undefined;
    return this.client.get('/learning/progress', params as Record<string, any>);
  }

  async getCalendar(month: string): Promise<ApiResponse<CalendarDay[]>> {
    return this.client.get('/learning/calendar', { month });
  }

  async getStats(): Promise<ApiResponse<LearningStats>> {
    return this.client.get('/learning/stats');
  }

  async getContinueLearning(): Promise<ApiResponse<ContinueLearning>> {
    return this.client.get('/learning/continue');
  }

  async getLearningPath(pathType: string): Promise<ApiResponse<PathLessonItem[]>> {
    return this.client.get('/learning/paths', { pathType } as Record<string, any>);
  }
}
