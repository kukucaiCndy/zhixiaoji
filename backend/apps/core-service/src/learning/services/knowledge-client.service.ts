import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface LessonInfo {
  id: string;
  title: string;
  chapterId: string;
  knowledgePoint: string | null;
}

/**
 * 内部 HTTP 客户端，调用 knowledge-service 获取知识内容数据
 */
@Injectable()
export class KnowledgeClientService {
  private readonly logger = new Logger(KnowledgeClientService.name);
  private readonly baseUrl: string;
  private readonly internalKey: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get('SERVER_HOST', 'localhost');
    const port = this.configService.get('KNOWLEDGE_SERVICE_PORT', '12303');
    this.baseUrl = `http://${host}:${port}`;
    this.internalKey = this.configService.get('INTERNAL_API_KEY', 'dev_internal_key_2024');
  }

  private async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    }

    const res = await fetch(url.toString(), {
      headers: { 'X-Internal-Key': this.internalKey },
    });

    if (!res.ok) {
      throw new Error(`knowledge-service 调用失败: ${res.status} ${res.statusText}`);
    }

    const body = await res.json();
    return body.data;
  }

  async getLessonsByChapterIds(chapterIds: string[]): Promise<LessonInfo[]> {
    if (chapterIds.length === 0) return [];
    const results: LessonInfo[] = [];
    for (const chapterId of chapterIds) {
      const lessons = await this.get<any[]>(`/api/v1/knowledge/lessons`, { chapterId });
      results.push(...lessons.map((l: any) => ({
        id: l.id,
        title: l.title,
        chapterId: l.chapterId,
        knowledgePoint: l.knowledgePoint,
      })));
    }
    return results;
  }

  async getLessonInfo(lessonId: string): Promise<LessonInfo | null> {
    try {
      const lesson = await this.get<any>(`/api/v1/knowledge/lessons/${lessonId}`);
      return {
        id: lesson.id,
        title: lesson.title,
        chapterId: lesson.chapterId,
        knowledgePoint: lesson.knowledgePoint,
      };
    } catch {
      this.logger.warn(`获取小结信息失败: lessonId=${lessonId}`);
      return null;
    }
  }

  async getChapterInfo(chapterId: string): Promise<{ id: string; title: string; subjectId: string } | null> {
    try {
      const res = await this.get<any>(`/api/v1/knowledge/chapters/${chapterId}`);
      return { id: res.id, title: res.title, subjectId: res.subjectId };
    } catch {
      this.logger.warn(`获取章节信息失败: chapterId=${chapterId}`);
      return null;
    }
  }

  async getSubjectInfo(subjectId: string): Promise<{ id: string; name: string; categoryId: string } | null> {
    try {
      const res = await this.get<any>(`/api/v1/knowledge/subjects/${subjectId}`);
      return { id: res.id, name: res.name, categoryId: res.categoryId };
    } catch {
      this.logger.warn(`获取类目信息失败: subjectId=${subjectId}`);
      return null;
    }
  }

  /** 获取所有已发布的类目（知识体系） */
  async getAllPublishedSubjects(): Promise<{ id: string; name: string }[]> {
    try {
      const subjects = await this.get<any[]>(`/api/v1/knowledge/subjects`);
      return subjects
        .filter((s: any) => s.status === 'published')
        .map((s: any) => ({ id: s.id, name: s.name }));
    } catch {
      this.logger.warn('获取已发布类目列表失败');
      return [];
    }
  }

  /** 获取所有可见的分类 */
  async getVisibleCategories(): Promise<{ id: string; name: string }[]> {
    try {
      const categories = await this.get<any[]>(`/api/v1/knowledge/categories`);
      return categories
        .filter((c: any) => c.status === 'visible')
        .map((c: any) => ({ id: c.id, name: c.name }));
    } catch {
      this.logger.warn('获取分类列表失败');
      return [];
    }
  }

  /** 获取某分类下已发布的类目 */
  async getPublishedSubjectsByCategory(categoryId: string): Promise<{ id: string }[]> {
    try {
      const subjects = await this.get<any[]>(`/api/v1/knowledge/subjects`);
      return subjects
        .filter((s: any) => s.categoryId === categoryId && s.status === 'published')
        .map((s: any) => ({ id: s.id }));
    } catch {
      this.logger.warn(`获取分类 ${categoryId} 下的类目失败`);
      return [];
    }
  }

  /** 获取某个类目下的所有章节和小结 */
  async getSubjectDetail(subjectId: string): Promise<{
    chapters: Array<{ id: string; title: string; lessons: Array<{ id: string; title: string }> }>;
  }> {
    try {
      const subject = await this.get<any>(`/api/v1/knowledge/subjects/${subjectId}`);
      const chapters: Array<{ id: string; title: string; lessons: Array<{ id: string; title: string }> }> = [];
      
      for (const ch of (subject.chapters || [])) {
        const lessons = await this.get<any[]>(`/api/v1/knowledge/lessons`, { chapterId: ch.id });
        chapters.push({
          id: ch.id,
          title: ch.title,
          lessons: lessons.map((l: any) => ({ id: l.id, title: l.title })),
        });
      }
      
      return { chapters };
    } catch {
      return { chapters: [] };
    }
  }
}
