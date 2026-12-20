import type { HttpClient } from '../client/http-client';
import type { ApiResponse } from '../types/common';
import type {
  Category,
  CategoryDetail,
  CategoryQueryParams,
  Subject,
  SubjectSummary,
  SubjectDetail,
  SubjectQueryParams,
  Chapter,
  ChapterSummary,
  ChapterDetail,
  ChapterQueryParams,
  Lesson,
  LessonSummary,
  LessonQueryParams,
  StudyStats,
  StudyProgressItem,
  RecommendationItem,
} from '../types/knowledge';

const MINIPROGRAM_HEADERS = { 'x-client-type': 'miniprogram' };

export class KnowledgeApi {
  constructor(private readonly client: HttpClient) {}

  // ========== 分类 (Category) API ==========

  async listCategories(params?: CategoryQueryParams): Promise<ApiResponse<Category[]>> {
    return this.client.get('/knowledge/categories', params as Record<string, any>, MINIPROGRAM_HEADERS);
  }

  async getCategory(id: string): Promise<ApiResponse<CategoryDetail>> {
    return this.client.get('/knowledge/categories/' + id, undefined, MINIPROGRAM_HEADERS);
  }

  async showCategory(id: string): Promise<ApiResponse<Category>> {
    return this.client.patch('/knowledge/categories/' + id + '/show');
  }

  async hideCategory(id: string): Promise<ApiResponse<Category>> {
    return this.client.patch('/knowledge/categories/' + id + '/hide');
  }

  // ========== 类目 (Subject) API ==========

  async listSubjects(params?: SubjectQueryParams): Promise<ApiResponse<Subject[]>> {
    return this.client.get('/knowledge/subjects', params as Record<string, any>, MINIPROGRAM_HEADERS);
  }

  async getSubject(id: string): Promise<ApiResponse<SubjectDetail>> {
    return this.client.get('/knowledge/subjects/' + id, undefined, MINIPROGRAM_HEADERS);
  }

  async publishSubject(id: string): Promise<ApiResponse<Subject>> {
    return this.client.patch('/knowledge/subjects/' + id + '/publish');
  }

  async unpublishSubject(id: string): Promise<ApiResponse<Subject>> {
    return this.client.patch('/knowledge/subjects/' + id + '/unpublish');
  }

  // ========== 章节 (Chapter) API ==========

  async listChapters(params?: ChapterQueryParams): Promise<ApiResponse<Chapter[]>> {
    return this.client.get('/knowledge/chapters', params as Record<string, any>, MINIPROGRAM_HEADERS);
  }

  async getChapter(id: string): Promise<ApiResponse<ChapterDetail>> {
    return this.client.get('/knowledge/chapters/' + id, undefined, MINIPROGRAM_HEADERS);
  }

  async reorderChapters(subjectId: string, order: string[]): Promise<ApiResponse<void>> {
    return this.client.put('/knowledge/chapters/reorder', { subjectId, order });
  }

  // ========== 小结 (Lesson) API ==========

  async listLessons(params?: LessonQueryParams): Promise<ApiResponse<Lesson[]>> {
    return this.client.get('/knowledge/lessons', params as Record<string, any>, MINIPROGRAM_HEADERS);
  }

  async getLesson(id: string): Promise<ApiResponse<Lesson>> {
    return this.client.get('/knowledge/lessons/' + id, undefined, MINIPROGRAM_HEADERS);
  }

  async updateLessonHtml(id: string, htmlContent: string): Promise<ApiResponse<Lesson>> {
    return this.client.put('/knowledge/lessons/' + id + '/html', { htmlContent });
  }

  async reorderLessons(chapterId: string, order: string[]): Promise<ApiResponse<void>> {
    return this.client.put('/knowledge/lessons/reorder', { chapterId, order });
  }

  // ========== 学习统计 ==========

  async getStudyStats(): Promise<ApiResponse<StudyStats>> {
    return this.client.get('/knowledge/stats');
  }

  async getStudyProgress(): Promise<ApiResponse<StudyProgressItem[]>> {
    return this.client.get('/knowledge/progress');
  }

  async getRecommendations(): Promise<ApiResponse<RecommendationItem[]>> {
    return this.client.get('/knowledge/recommendations');
  }

  async getWrongQuestions(params?: { status?: string; category?: string }): Promise<ApiResponse<any[]>> {
    return this.client.get('/knowledge/wrong-questions', params as Record<string, any>);
  }
}
