import type { HttpClient } from '../client/http-client';
import type { ApiResponse } from '../types/common';
import type {
  Category,
  CategoryDetail,
  CategoryQueryParams,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  Subject,
  SubjectSummary,
  SubjectDetail,
  SubjectQueryParams,
  CreateSubjectRequest,
  UpdateSubjectRequest,
  Chapter,
  ChapterSummary,
  ChapterDetail,
  ChapterQueryParams,
  CreateChapterRequest,
  UpdateChapterRequest,
  ReorderChaptersRequest,
  Lesson,
  LessonSummary,
  LessonQueryParams,
  CreateLessonRequest,
  UpdateLessonRequest,
  ReorderLessonsRequest,
  ColorScheme,
  CreateColorSchemeRequest,
  UpdateColorSchemeRequest,
  StudyStats,
  StudyProgressItem,
  RecommendationItem,
  Question,
  QuestionQueryParams,
  CreateQuestionRequest,
  UpdateQuestionRequest,
} from '../types/knowledge';
import {
  validateRequired,
  validateString,
  validateUuid,
  combineValidations,
} from '../utils/validator';
import { assertValidation, wrapApiError } from '../utils/error';

const ADMIN_HEADERS: Record<string, string> = { 'x-client-type': 'admin' };

export class KnowledgeApi {
  constructor(private readonly client: HttpClient) {}

  // ========== 分类 (Category) API ==========

  async listCategories(params?: CategoryQueryParams): Promise<ApiResponse<Category[]>> {
    try {
      return await this.client.get('/knowledge/categories', params as Record<string, any>, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/categories');
    }
  }

  async getCategory(id: string): Promise<ApiResponse<CategoryDetail>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/knowledge/categories/' + id, undefined, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/categories/' + id);
    }
  }

  async createCategory(data: CreateCategoryRequest): Promise<ApiResponse<Category>> {
    assertValidation(combineValidations(
      validateRequired(data?.name, 'name'),
      validateString(data?.name, 'name', 1, 256),
    ));
    try {
      return await this.client.post('/knowledge/categories', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/knowledge/categories');
    }
  }

  async updateCategory(id: string, data: UpdateCategoryRequest): Promise<ApiResponse<Category>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/knowledge/categories/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/categories/' + id);
    }
  }

  async deleteCategory(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/knowledge/categories/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/knowledge/categories/' + id);
    }
  }

  async showCategory(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.patch('/knowledge/categories/' + id + '/show');
    } catch (error) {
      return wrapApiError(error, 'PATCH', '/knowledge/categories/' + id + '/show');
    }
  }

  async hideCategory(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.patch('/knowledge/categories/' + id + '/hide');
    } catch (error) {
      return wrapApiError(error, 'PATCH', '/knowledge/categories/' + id + '/hide');
    }
  }

  // ========== 类目 (Subject) API ==========

  async listSubjects(params?: SubjectQueryParams): Promise<ApiResponse<Subject[]>> {
    try {
      return await this.client.get('/knowledge/subjects', params as Record<string, any>, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/subjects');
    }
  }

  async getSubject(id: string): Promise<ApiResponse<SubjectDetail>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/knowledge/subjects/' + id, undefined, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/subjects/' + id);
    }
  }

  async createSubject(data: CreateSubjectRequest): Promise<ApiResponse<Subject>> {
    assertValidation(combineValidations(
      validateRequired(data?.name, 'name'),
      validateString(data?.name, 'name', 1, 256),
      validateRequired(data?.categoryId, 'categoryId'),
      validateUuid(data?.categoryId, 'categoryId'),
    ));
    try {
      return await this.client.post('/knowledge/subjects', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/knowledge/subjects');
    }
  }

  async updateSubject(id: string, data: UpdateSubjectRequest): Promise<ApiResponse<Subject>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/knowledge/subjects/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/subjects/' + id);
    }
  }

  async deleteSubject(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/knowledge/subjects/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/knowledge/subjects/' + id);
    }
  }

  async publishSubject(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.patch('/knowledge/subjects/' + id + '/publish');
    } catch (error) {
      return wrapApiError(error, 'PATCH', '/knowledge/subjects/' + id + '/publish');
    }
  }

  async unpublishSubject(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.patch('/knowledge/subjects/' + id + '/unpublish');
    } catch (error) {
      return wrapApiError(error, 'PATCH', '/knowledge/subjects/' + id + '/unpublish');
    }
  }

  // ========== 章节 (Chapter) API ==========

  async listChapters(params?: ChapterQueryParams): Promise<ApiResponse<Chapter[]>> {
    try {
      return await this.client.get('/knowledge/chapters', params as Record<string, any>, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/chapters');
    }
  }

  async getChapter(id: string): Promise<ApiResponse<ChapterDetail>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/knowledge/chapters/' + id, undefined, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/chapters/' + id);
    }
  }

  async createChapter(data: CreateChapterRequest): Promise<ApiResponse<Chapter>> {
    assertValidation(combineValidations(
      validateRequired(data?.title, 'title'),
      validateString(data?.title, 'title', 1, 256),
      validateRequired(data?.subjectId, 'subjectId'),
      validateUuid(data?.subjectId, 'subjectId'),
    ));
    try {
      return await this.client.post('/knowledge/chapters', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/knowledge/chapters');
    }
  }

  async updateChapter(id: string, data: UpdateChapterRequest): Promise<ApiResponse<Chapter>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/knowledge/chapters/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/chapters/' + id);
    }
  }

  async deleteChapter(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/knowledge/chapters/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/knowledge/chapters/' + id);
    }
  }

  async reorderChapters(data: ReorderChaptersRequest): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(
      validateRequired(data?.subjectId, 'subjectId'),
      validateUuid(data?.subjectId, 'subjectId'),
      validateRequired(data?.order, 'order'),
    ));
    try {
      return await this.client.put('/knowledge/chapters/reorder', data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/chapters/reorder');
    }
  }

  // ========== 小结 (Lesson) API ==========

  async listLessons(params?: LessonQueryParams): Promise<ApiResponse<Lesson[]>> {
    try {
      return await this.client.get('/knowledge/lessons', params as Record<string, any>, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/lessons');
    }
  }

  async getLesson(id: string): Promise<ApiResponse<Lesson>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/knowledge/lessons/' + id, undefined, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/lessons/' + id);
    }
  }

  async createLesson(data: CreateLessonRequest): Promise<ApiResponse<Lesson>> {
    assertValidation(combineValidations(
      validateRequired(data?.title, 'title'),
      validateString(data?.title, 'title', 1, 256),
      validateRequired(data?.chapterId, 'chapterId'),
      validateUuid(data?.chapterId, 'chapterId'),
    ));
    try {
      return await this.client.post('/knowledge/lessons', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/knowledge/lessons');
    }
  }

  async updateLesson(id: string, data: UpdateLessonRequest): Promise<ApiResponse<Lesson>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/knowledge/lessons/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/lessons/' + id);
    }
  }

  async deleteLesson(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/knowledge/lessons/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/knowledge/lessons/' + id);
    }
  }

  async saveLessonHtml(id: string, htmlContent: string): Promise<ApiResponse<Lesson>> {
    assertValidation(combineValidations(
      validateRequired(id, 'id'),
      validateUuid(id, 'id'),
      validateRequired(htmlContent, 'htmlContent'),
    ));
    try {
      return await this.client.put('/knowledge/lessons/' + id + '/html', { htmlContent });
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/lessons/' + id + '/html');
    }
  }

  async reorderLessons(data: ReorderLessonsRequest): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(
      validateRequired(data?.chapterId, 'chapterId'),
      validateUuid(data?.chapterId, 'chapterId'),
      validateRequired(data?.order, 'order'),
    ));
    try {
      return await this.client.put('/knowledge/lessons/reorder', data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/lessons/reorder');
    }
  }

  // ========== 学习统计 ==========

  async getStudyStats(): Promise<ApiResponse<StudyStats>> {
    try {
      return await this.client.get('/knowledge/stats');
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/stats');
    }
  }

  async getStudyProgress(): Promise<ApiResponse<StudyProgressItem[]>> {
    try {
      return await this.client.get('/knowledge/progress');
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/progress');
    }
  }

  async getRecommendations(): Promise<ApiResponse<RecommendationItem[]>> {
    try {
      return await this.client.get('/knowledge/recommendations');
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/recommendations');
    }
  }

  async getWrongQuestions(params?: { status?: string; category?: string }): Promise<ApiResponse<any[]>> {
    try {
      return await this.client.get('/knowledge/wrong-questions', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/wrong-questions');
    }
  }

  // ========== 配色方案 (ColorScheme) API ==========

  async listColorSchemes(): Promise<ApiResponse<ColorScheme[]>> {
    try {
      return await this.client.get('/knowledge/color-schemes');
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/color-schemes');
    }
  }

  async getDefaultColorScheme(): Promise<ApiResponse<ColorScheme>> {
    try {
      return await this.client.get('/knowledge/color-schemes/default');
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/color-schemes/default');
    }
  }

  async getColorScheme(schemeId: string): Promise<ApiResponse<ColorScheme>> {
    assertValidation(combineValidations(
      validateRequired(schemeId, 'schemeId'),
      validateUuid(schemeId, 'schemeId'),
    ));
    try {
      return await this.client.get('/knowledge/color-schemes/' + schemeId);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/color-schemes/' + schemeId);
    }
  }

  async createColorScheme(data: CreateColorSchemeRequest): Promise<ApiResponse<ColorScheme>> {
    assertValidation(combineValidations(
      validateRequired(data?.schema, 'schema'),
      validateRequired(data?.theme, 'theme'),
    ));
    try {
      return await this.client.post('/knowledge/color-schemes', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/knowledge/color-schemes');
    }
  }

  async updateColorScheme(schemeId: string, data: UpdateColorSchemeRequest): Promise<ApiResponse<ColorScheme>> {
    assertValidation(combineValidations(
      validateRequired(schemeId, 'schemeId'),
      validateUuid(schemeId, 'schemeId'),
    ));
    try {
      return await this.client.put('/knowledge/color-schemes/' + schemeId, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/color-schemes/' + schemeId);
    }
  }

  async deleteColorScheme(schemeId: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(
      validateRequired(schemeId, 'schemeId'),
      validateUuid(schemeId, 'schemeId'),
    ));
    try {
      return await this.client.delete('/knowledge/color-schemes/' + schemeId);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/knowledge/color-schemes/' + schemeId);
    }
  }

  // ========== 题目 (Question) API ==========

  async listQuestions(params?: QuestionQueryParams): Promise<ApiResponse<{ items: Question[]; total: number; page: number; pageSize: number }>> {
    try {
      return await this.client.get('/knowledge/questions', params as Record<string, any>, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/questions');
    }
  }

  async getQuestion(id: string): Promise<ApiResponse<Question>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/knowledge/questions/' + id, undefined, ADMIN_HEADERS);
    } catch (error) {
      return wrapApiError(error, 'GET', '/knowledge/questions/' + id);
    }
  }

  async createQuestion(data: CreateQuestionRequest): Promise<ApiResponse<Question>> {
    assertValidation(combineValidations(
      validateRequired(data?.type, 'type'),
      validateRequired(data?.content, 'content'),
      validateString(data?.content, 'content', 1),
      validateRequired(data?.correctAnswer, 'correctAnswer'),
      validateRequired(data?.lessonId, 'lessonId'),
      validateUuid(data?.lessonId, 'lessonId'),
    ));
    try {
      return await this.client.post('/knowledge/questions', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/knowledge/questions');
    }
  }

  async updateQuestion(id: string, data: UpdateQuestionRequest): Promise<ApiResponse<Question>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/knowledge/questions/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/knowledge/questions/' + id);
    }
  }

  async deleteQuestion(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/knowledge/questions/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/knowledge/questions/' + id);
    }
  }
}
