import { Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Category } from '../entities/category.entity';
import { Subject } from '../entities/subject.entity';
import { Chapter } from '../entities/chapter.entity';
import { Lesson } from '../entities/lesson.entity';
import { HtmlStorageService } from './html-storage.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CreateSubjectDto,
  UpdateSubjectDto,
  CreateChapterDto,
  UpdateChapterDto,
  CreateLessonDto,
  UpdateLessonDto,
  ReorderChaptersDto,
  ReorderLessonsDto,
  CategoryStatus,
  PublishStatus,
} from '../dto/knowledge.dto';

@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
    @InjectRepository(Chapter)
    private readonly chapterRepo: Repository<Chapter>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    private readonly htmlStorageService: HtmlStorageService,
  ) {}

  // ==================== 分类 (Category) ====================

  /**
   * 获取分类列表
   * @param clientType 客户端类型: miniprogram 只返回 visible, admin 返回全部
   * @param status 显式状态筛选（管理端可用）
   */
  async listCategories(clientType: string, status?: CategoryStatus) {
    const where: any = {};
    if (clientType === 'miniprogram') {
      where.status = 'visible';
    } else if (status) {
      where.status = status;
    }
    const categories = await this.categoryRepo.find({ where, order: { sortOrder: 'ASC', createdAt: 'ASC' } });

    // 附加各分类下的学科数量
    const categoryIds = categories.map((c) => c.id);
    const subjectCounts = await this.subjectRepo
      .createQueryBuilder('s')
      .select('s."categoryId"', 'categoryId')
      .addSelect('COUNT(*)', 'count')
      .where('s."categoryId" IN (:...ids)', { ids: categoryIds })
      .groupBy('s."categoryId"')
      .getRawMany<{ categoryId: string; count: string }>();

    const countMap = new Map(subjectCounts.map((r) => [r.categoryId, parseInt(r.count, 10)]));

    return categories.map((c) => ({
      ...c,
      subjectCount: countMap.get(c.id) || 0,
    }));
  }

  /**
   * 获取分类详情（含类目列表）
   * 小程序端：只返回 published 的类目
   * 管理端：返回所有类目
   */
  async getCategory(id: string, clientType: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');
    // 小程序端隐藏分类不可访问
    if (clientType === 'miniprogram' && category.status === 'hidden') {
      throw new NotFoundException('分类不存在');
    }
    const subjectWhere: any = { categoryId: id };
    if (clientType === 'miniprogram') {
      subjectWhere.status = 'published';
    }
    const subjects = await this.subjectRepo.find({
      where: subjectWhere,
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });

    return {
      ...category,
      subjects,
      subjectCount: subjects.length,
    };
  }

  async createCategory(dto: CreateCategoryDto) {
    if (dto.sortOrder === undefined) {
      const max = await this.categoryRepo.maximum('sortOrder');
      dto.sortOrder = (max ?? -1) + 1;
    }
    const entity = this.categoryRepo.create(dto);
    return this.categoryRepo.save(entity);
  }

  async updateCategory(id: string, dto: UpdateCategoryDto) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');
    await this.categoryRepo.update(id, dto);
    return this.categoryRepo.findOne({ where: { id } });
  }

  async deleteCategory(id: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');
    await this.categoryRepo.delete(id);
  }

  async showCategory(id: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');
    await this.categoryRepo.update(id, { status: 'visible' as const });
  }

  async hideCategory(id: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');
    await this.categoryRepo.update(id, { status: 'hidden' as const });
  }

  // ==================== 类目 (Subject) ====================

  /**
   * 获取类目列表
   * 小程序端：只返回 published 的类目
   * 管理端：返回全部（可按 status 筛选）
   */
  async listSubjects(clientType: string, categoryId?: string, status?: PublishStatus) {
    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (clientType === 'miniprogram') {
      where.status = 'published';
    } else if (status) {
      where.status = status;
    }
    const subjects = await this.subjectRepo.find({ where, order: { sortOrder: 'ASC', createdAt: 'ASC' } });

    // 附加各学科下的章节数和小节数
    const subjectIds = subjects.map((s) => s.id);

    const [chapterCounts, lessonCounts] = await Promise.all([
      this.chapterRepo
        .createQueryBuilder('ch')
        .select('ch."subjectId"', 'subjectId')
        .addSelect('COUNT(*)', 'count')
        .where('ch."subjectId" IN (:...ids)', { ids: subjectIds })
        .groupBy('ch."subjectId"')
        .getRawMany<{ subjectId: string; count: string }>(),
      this.lessonRepo
        .createQueryBuilder('l')
        .select('ch."subjectId"', 'subjectId')
        .addSelect('COUNT(*)', 'count')
        .innerJoin('chapters', 'ch', 'ch.id = l."chapterId"')
        .where('ch."subjectId" IN (:...ids)', { ids: subjectIds })
        .groupBy('ch."subjectId"')
        .getRawMany<{ subjectId: string; count: string }>(),
    ]);

    const chapterCountMap = new Map(chapterCounts.map((r) => [r.subjectId, parseInt(r.count, 10)]));
    const lessonCountMap = new Map(lessonCounts.map((r) => [r.subjectId, parseInt(r.count, 10)]));

    return subjects.map((s) => ({
      ...s,
      chapterCount: chapterCountMap.get(s.id) || 0,
      lessonCount: lessonCountMap.get(s.id) || 0,
    }));
  }

  /**
   * 获取类目详情（含章节列表）
   * 小程序端：下架类目不可访问
   * 管理端：返回所有类目
   */
  async getSubject(id: string, clientType: string) {
    const subject = await this.subjectRepo.findOne({ where: { id } });
    if (!subject) throw new NotFoundException('类目不存在');
    // 小程序端下架类目不可访问
    if (clientType === 'miniprogram' && subject.status !== 'published') {
      throw new NotFoundException('类目不存在');
    }
    const chapters = await this.chapterRepo.find({
      where: { subjectId: id },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });

    // 统计小结数
    const chapterIds = chapters.map((ch) => ch.id);
    const lessonCount = chapterIds.length > 0
      ? await this.lessonRepo.count({ where: { chapterId: In(chapterIds) } })
      : 0;

    return {
      ...subject,
      chapters,
      chapterCount: chapters.length,
      lessonCount,
    };
  }

  async createSubject(dto: CreateSubjectDto) {
    if (dto.sortOrder === undefined) {
      const max = await this.subjectRepo.maximum('sortOrder', { categoryId: dto.categoryId });
      dto.sortOrder = (max ?? -1) + 1;
    }
    const entity = this.subjectRepo.create(dto);
    return this.subjectRepo.save(entity);
  }

  async updateSubject(id: string, dto: UpdateSubjectDto) {
    const subject = await this.subjectRepo.findOne({ where: { id } });
    if (!subject) throw new NotFoundException('类目不存在');
    await this.subjectRepo.update(id, dto);
    return this.subjectRepo.findOne({ where: { id } });
  }

  async deleteSubject(id: string) {
    const subject = await this.subjectRepo.findOne({ where: { id } });
    if (!subject) throw new NotFoundException('类目不存在');
    await this.subjectRepo.delete(id);
  }

  async publishSubject(id: string) {
    const subject = await this.subjectRepo.findOne({ where: { id } });
    if (!subject) throw new NotFoundException('类目不存在');
    await this.subjectRepo.update(id, { status: 'published' as const });
  }

  async unpublishSubject(id: string) {
    const subject = await this.subjectRepo.findOne({ where: { id } });
    if (!subject) throw new NotFoundException('类目不存在');
    await this.subjectRepo.update(id, { status: 'draft' as const });
  }

  // ==================== 章节 (Chapter) ====================

  /**
   * 获取章节列表
   * Chapter 没有 status 字段，所有端都返回全部
   */
  async listChapters(subjectId?: string) {
    const where: any = {};
    if (subjectId) where.subjectId = subjectId;
    return this.chapterRepo.find({ where, order: { sortOrder: 'ASC', createdAt: 'ASC' } });
  }

  /**
   * 获取章节详情（含小结列表）
   * 小结的可见性跟随父级 Subject 状态，不作单独过滤
   */
  async getChapter(id: string, clientType: string) {
    const chapter = await this.chapterRepo.findOne({ where: { id } });
    if (!chapter) throw new NotFoundException('章节不存在');
    // 小程序端：检查父 Subject 状态
    if (clientType === 'miniprogram') {
      const subject = await this.subjectRepo.findOne({ where: { id: chapter.subjectId } });
      if (!subject || subject.status !== 'published') {
        throw new NotFoundException('章节不存在');
      }
    }
    const lessons = await this.lessonRepo.find({
      where: { chapterId: id },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
    return { ...chapter, lessons: this.withFallbackHtmlUrl(lessons) };
  }

  async createChapter(dto: CreateChapterDto) {
    // 检查同一 subject 下是否已有同名章节（防止重复创建）
    const existing = await this.chapterRepo.findOne({
      where: { subjectId: dto.subjectId, title: dto.title },
    });

    if (existing) {
      // 已存在则更新：只覆盖 dto 中显式提供的非 null 字段
      const updates: Record<string, any> = {};
      if (dto.description !== undefined) updates.description = dto.description;
      if (dto.goal !== undefined) updates.goal = dto.goal;
      if (dto.content !== undefined) updates.content = dto.content;
      if (dto.unlockPoints !== undefined) updates.unlockPoints = dto.unlockPoints;
      if (dto.sortOrder !== undefined) updates.sortOrder = dto.sortOrder;

      if (Object.keys(updates).length > 0) {
        await this.chapterRepo.update(existing.id, updates);
      }
      return this.chapterRepo.findOne({ where: { id: existing.id } });
    }

    if (dto.sortOrder === undefined) {
      const max = await this.chapterRepo.maximum('sortOrder', { subjectId: dto.subjectId });
      dto.sortOrder = (max ?? -1) + 1;
    }
    const entity = this.chapterRepo.create(dto);
    return this.chapterRepo.save(entity);
  }

  async updateChapter(id: string, dto: UpdateChapterDto) {
    const chapter = await this.chapterRepo.findOne({ where: { id } });
    if (!chapter) throw new NotFoundException('章节不存在');
    await this.chapterRepo.update(id, dto);
    return this.chapterRepo.findOne({ where: { id } });
  }

  async deleteChapter(id: string) {
    const chapter = await this.chapterRepo.findOne({ where: { id } });
    if (!chapter) throw new NotFoundException('章节不存在');
    await this.chapterRepo.delete(id);
  }

  async reorderChapters(dto: ReorderChaptersDto) {
    for (let i = 0; i < dto.order.length; i++) {
      await this.chapterRepo.update(dto.order[i], { sortOrder: i });
    }
  }

  // ==================== 小结 (Lesson) ====================

  /**
   * 获取小结列表
   * 小程序端/管理端均返回所有（可见性由父级 Subject 状态控制）
   */
  async listLessons(chapterId?: string) {
    const where: any = {};
    if (chapterId) where.chapterId = chapterId;
    const lessons = await this.lessonRepo.find({ where, order: { sortOrder: 'ASC', createdAt: 'ASC' } });
    return this.withFallbackHtmlUrl(lessons);
  }

  /**
   * 获取小结详情
   * 小程序端：检查父级 Subject 状态
   */
  async getLesson(id: string, clientType: string) {
    const lesson = await this.lessonRepo.findOne({ where: { id } });
    if (!lesson) throw new NotFoundException('小结不存在');
    // 小程序端：检查父 Subject 是否已发布
    if (clientType === 'miniprogram') {
      const chapter = await this.chapterRepo.findOne({ where: { id: lesson.chapterId } });
      if (!chapter) throw new NotFoundException('小结不存在');
      const subject = await this.subjectRepo.findOne({ where: { id: chapter.subjectId } });
      if (!subject || subject.status !== 'published') {
        throw new NotFoundException('小结不存在');
      }
    }
    return this.withFallbackHtmlUrl([lesson])[0];
  }

  async createLesson(dto: CreateLessonDto) {
    if (dto.sortOrder === undefined) {
      const max = await this.lessonRepo.maximum('sortOrder', { chapterId: dto.chapterId });
      dto.sortOrder = (max ?? -1) + 1;
    }
    const entity = this.lessonRepo.create(dto);
    return this.lessonRepo.save(entity);
  }

  async updateLesson(id: string, dto: UpdateLessonDto) {
    const lesson = await this.lessonRepo.findOne({ where: { id } });
    if (!lesson) throw new NotFoundException('小结不存在');
    await this.lessonRepo.update(id, dto);
    return this.lessonRepo.findOne({ where: { id } });
  }

  async deleteLesson(id: string) {
    const lesson = await this.lessonRepo.findOne({ where: { id } });
    if (!lesson) throw new NotFoundException('小结不存在');
    await this.lessonRepo.delete(id);
  }

  async saveLessonHtml(id: string, htmlContent: string) {
    const lesson = await this.lessonRepo.findOne({ where: { id } });
    if (!lesson) throw new NotFoundException('小结不存在');

    // 下载 HTML 中的外部图片到服务器，并替换 URL
    const processedHtml = await this.htmlStorageService.processAndStoreImages(
      lesson.chapterId,
      id,
      htmlContent,
    );

    // 将处理后的 HTML 写入磁盘
    this.htmlStorageService.writeHtmlPage(lesson.chapterId, id, processedHtml);

    // 保存到数据库（含 htmlUrl）
    const htmlUrl = this.htmlStorageService.getAccessUrl(lesson.chapterId, id);
    await this.lessonRepo.update(id, { latestHtmlContent: processedHtml, htmlUrl });
    this.logger.log(`小结 HTML 保存成功: lessonId=${id}, chapterId=${lesson.chapterId}`);
  }

  async reorderLessons(dto: ReorderLessonsDto) {
    for (let i = 0; i < dto.order.length; i++) {
      await this.lessonRepo.update(dto.order[i], { sortOrder: i });
    }
  }

  /** 为没有 htmlUrl 的小结设置兜底页面 URL */
  private withFallbackHtmlUrl(lessons: any[]): any[] {
    const fallback = this.htmlStorageService.getFallbackPageUrl();
    return lessons.map((l) => {
      if (l.htmlUrl) return l;
      // 有 latestHtmlContent 但无 htmlUrl：按约定路径生成 URL
      if (l.latestHtmlContent && l.chapterId) {
        return { ...l, htmlUrl: this.htmlStorageService.getAccessUrl(l.chapterId, l.id) };
      }
      // 完全没有内容：返回兜底页
      return { ...l, htmlUrl: fallback };
    });
  }
}
