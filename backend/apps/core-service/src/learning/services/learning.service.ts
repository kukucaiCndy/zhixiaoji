import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserLearningStats } from '../entities/user-learning-stats.entity';
import { StudyCalendar } from '../entities/study-calendar.entity';
import { UserBookmark } from '../entities/user-bookmark.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { UserChapterProgress } from '../entities/user-chapter-progress.entity';
import { LearningPath, PathType } from '../entities/learning-path.entity';
import { KnowledgeClientService } from './knowledge-client.service';
import {
  CalendarDay,
  LearningStats,
  SubjectProgress,
  ChapterProgressItem,
  ContinueLearning,
  PathLessonItem,
} from '../dto/learning.dto';

@Injectable()
export class LearningService {
  private readonly logger = new Logger(LearningService.name);

  constructor(
    @InjectRepository(UserLearningStats)
    private readonly statsRepo: Repository<UserLearningStats>,
    @InjectRepository(StudyCalendar)
    private readonly calendarRepo: Repository<StudyCalendar>,
    @InjectRepository(UserBookmark)
    private readonly bookmarkRepo: Repository<UserBookmark>,
    @InjectRepository(UserProgress)
    private readonly progressRepo: Repository<UserProgress>,
    @InjectRepository(UserChapterProgress)
    private readonly chapterProgressRepo: Repository<UserChapterProgress>,
    @InjectRepository(LearningPath)
    private readonly pathRepo: Repository<LearningPath>,
    private readonly knowledgeClient: KnowledgeClientService,
  ) {}

  // ==================== 标记学习 ====================

  async markLearned(userId: string, lessonId: string, studyMinutes?: number) {
    const today = this.todayStr();

    // 更新/插入今日日历记录
    let calendar = await this.calendarRepo.findOne({ where: { userId, studyDate: today } });
    if (!calendar) {
      calendar = this.calendarRepo.create({
        userId,
        studyDate: today,
        lessonsCompleted: 0,
        quizzesAnswered: 0,
        quizCorrect: 0,
        studyMinutes: 0,
      });
    }
    calendar.lessonsCompleted = (calendar.lessonsCompleted || 0) + 1;
    if (studyMinutes && studyMinutes > 0) {
      calendar.studyMinutes = (calendar.studyMinutes || 0) + studyMinutes;
    }
    await this.calendarRepo.save(calendar);

    // 更新用户学习统计
    let stats = await this.statsRepo.findOne({ where: { userId } });
    if (!stats) {
      stats = this.statsRepo.create({
        userId,
        totalStudyDays: 0,
        totalLessonsCompleted: 0,
        totalQuizzesAnswered: 0,
        totalQuizCorrect: 0,
      });
    }
    stats.totalLessonsCompleted += 1;
    stats.lastLessonId = lessonId;
    stats.lastStudyAt = new Date();

    // 统计学习天数
    const distinctDays = await this.calendarRepo
      .createQueryBuilder('c')
      .select('COUNT(DISTINCT c."studyDate")', 'cnt')
      .where('c."userId" = :userId', { userId })
      .getRawOne<{ cnt: string }>();
    stats.totalStudyDays = parseInt(distinctDays?.cnt || '0', 10);

    await this.statsRepo.save(stats);

    // 同步 UserProgress
    await this.syncProgress(userId, lessonId);
  }

  // ==================== 学习进度（按章节维度） ====================

  /**
   * 获取用户在各章节下的学习进度
   * 进度 = completedLessons / totalLessons * 100
   * markLearned 时前端报告，后端同步更新
   */
  async getProgress(userId: string, subjectId?: string): Promise<ChapterProgressItem[]> {
    const where: any = { userId };
    if (subjectId) where.subjectId = subjectId;

    const rows = await this.chapterProgressRepo.find({
      where,
      order: { subjectName: 'ASC', chapterTitle: 'ASC' },
    });

    if (rows.length === 0) {
      // 首次查询：初始化该用户所有章节进度
      return this.initChapterProgress(userId, subjectId);
    }

    return rows.map((r) => ({
      chapterId: r.chapterId,
      chapterTitle: r.chapterTitle,
      subjectId: r.subjectId,
      subjectName: r.subjectName,
      totalLessons: r.totalLessons,
      completedLessons: r.completedLessons,
      progressPercent: r.totalLessons > 0 ? Math.round((r.completedLessons / r.totalLessons) * 100) : 0,
    }));
  }

  // ==================== 学习日历 ====================

  async getCalendar(userId: string, month: string): Promise<CalendarDay[]> {
    const [year, mon] = month.split('-').map(Number);
    const startDate = `${year}-${String(mon).padStart(2, '0')}-01`;
    const lastDay = new Date(year, mon, 0).getDate();
    const endDate = `${year}-${String(mon).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const records = await this.calendarRepo
      .createQueryBuilder('c')
      .where('c."userId" = :userId', { userId })
      .andWhere('c."studyDate" >= :start', { start: startDate })
      .andWhere('c."studyDate" <= :end', { end: endDate })
      .orderBy('c."studyDate"', 'ASC')
      .getMany();

    return records.map((r) => ({
      date: r.studyDate,
      lessonsCompleted: r.lessonsCompleted,
      quizzesAnswered: r.quizzesAnswered,
      quizCorrect: r.quizCorrect,
      studyMinutes: r.studyMinutes,
    }));
  }

  // ==================== 学习统计 ====================

  async getStats(userId: string): Promise<LearningStats> {
    let stats = await this.statsRepo.findOne({ where: { userId } });
    if (!stats) {
      stats = this.statsRepo.create({ userId });
      await this.statsRepo.save(stats);
    }

    const accuracy = stats.totalQuizzesAnswered > 0
      ? Math.round((stats.totalQuizCorrect / stats.totalQuizzesAnswered) * 100)
      : 0;

    const streakDays = await this.calculateStreak(userId);

    return {
      totalStudyDays: stats.totalStudyDays,
      totalLessonsCompleted: stats.totalLessonsCompleted,
      totalQuizzesAnswered: stats.totalQuizzesAnswered,
      quizAccuracy: accuracy,
      streakDays,
    };
  }

  // ==================== 续学入口 ====================

  async getContinueLearning(userId: string): Promise<ContinueLearning> {
    const stats = await this.statsRepo.findOne({ where: { userId } });
    if (!stats?.lastLessonId) {
      return { lastLessonId: null, lastLessonTitle: null, lastSubjectId: null, lastSubjectName: null };
    }

    const lesson = await this.knowledgeClient.getLessonInfo(stats.lastLessonId);
    if (!lesson) {
      return { lastLessonId: stats.lastLessonId, lastLessonTitle: null, lastSubjectId: null, lastSubjectName: null };
    }

    const chapter = await this.knowledgeClient.getChapterInfo(lesson.chapterId);
    const subject = chapter ? await this.knowledgeClient.getSubjectInfo(chapter.subjectId) : null;

    return {
      lastLessonId: lesson.id,
      lastLessonTitle: lesson.title,
      lastSubjectId: subject?.id || null,
      lastSubjectName: subject?.name || null,
    };
  }

  // ==================== 收藏 ====================

  async toggleBookmark(userId: string, lessonId: string): Promise<{ bookmarked: boolean }> {
    const existing = await this.bookmarkRepo.findOne({ where: { userId, lessonId } });
    if (existing) {
      await this.bookmarkRepo.remove(existing);
      return { bookmarked: false };
    }
    await this.bookmarkRepo.save({ userId, lessonId });
    return { bookmarked: true };
  }

  async listBookmarks(userId: string, page: number, pageSize: number) {
    const [items, total] = await this.bookmarkRepo.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 批量获取小结信息
    const lessonIds = items.map((b) => b.lessonId);
    const lessonInfos = new Map<string, { title: string; chapterId: string }>();
    for (const id of lessonIds) {
      const info = await this.knowledgeClient.getLessonInfo(id);
      if (info) lessonInfos.set(id, { title: info.title, chapterId: info.chapterId });
    }

    const enriched = items.map((b) => ({
      id: b.id,
      lessonId: b.lessonId,
      lessonTitle: lessonInfos.get(b.lessonId)?.title || '未知小结',
      createdAt: b.createdAt.toISOString(),
    }));

    return { items: enriched, total, page, pageSize };
  }

  // ==================== 学习路径 ====================

  async getLearningPath(userId: string, pathType: PathType): Promise<PathLessonItem[]> {
    // 先查缓存（1小时内有效）
    const cached = await this.pathRepo.findOne({
      where: { userId, pathType: pathType as PathType },
      order: { generatedAt: 'DESC' },
    });

    const now = new Date();
    if (cached && cached.lessonIds.length > 0 && (!cached.expiresAt || new Date(cached.expiresAt) > now)) {
      return this.enrichLessonItems(cached.lessonIds);
    }

    // 生成新路径
    let lessonIds: string[] = [];
    switch (pathType) {
      case PathType.QUICK:
        lessonIds = await this.generateQuickPath(userId);
        break;
      case PathType.INTEREST:
        lessonIds = await this.generateInterestPath(userId);
        break;
      case PathType.WEAKNESS:
        lessonIds = await this.generateWeaknessPath(userId);
        break;
    }

    // 保存缓存
    const entity = this.pathRepo.create({
      userId,
      pathType: pathType as PathType,
      lessonIds,
      generatedAt: now,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000), // 1小时
    });
    await this.pathRepo.save(entity);

    return this.enrichLessonItems(lessonIds);
  }

  // ==================== 私有方法 ====================

  private todayStr(): string {
    return new Date().toISOString().split('T')[0];
  }

  /** 同步 UserChapterProgress：lesson 所属章节的 completedLessons +1 */
  private async syncProgress(userId: string, lessonId: string) {
    try {
      const lesson = await this.knowledgeClient.getLessonInfo(lessonId);
      if (!lesson) return;

      const chapter = await this.knowledgeClient.getChapterInfo(lesson.chapterId);
      if (!chapter) return;

      const subject = await this.knowledgeClient.getSubjectInfo(chapter.subjectId);
      if (!subject) return;

      // 查找或创建章节进度
      let cp = await this.chapterProgressRepo.findOne({
        where: { userId, chapterId: lesson.chapterId },
      });

      if (!cp) {
        // 计算该章节的总小结数
        const allLessons = await this.getChapterTotalLessons(lesson.chapterId);

        cp = this.chapterProgressRepo.create({
          userId,
          chapterId: lesson.chapterId,
          chapterTitle: chapter.title,
          subjectId: chapter.subjectId,
          subjectName: subject.name,
          totalLessons: allLessons,
          completedLessons: 0,
        });
      }

      cp.completedLessons = Math.min(cp.totalLessons, cp.completedLessons + 1);
      await this.chapterProgressRepo.save(cp);
    } catch (error: any) {
      this.logger.warn(`同步 UserChapterProgress 失败: ${error.message}`);
    }
  }

  /** 初始化用户所有章节进度 */
  private async initChapterProgress(userId: string, filterSubjectId?: string): Promise<ChapterProgressItem[]> {
    const result: ChapterProgressItem[] = [];
    try {
      const subjects = await this.knowledgeClient.getAllPublishedSubjects();
      for (const s of subjects) {
        if (filterSubjectId && s.id !== filterSubjectId) continue;
        const detail = await this.knowledgeClient.getSubjectDetail(s.id);
        const subjInfo = await this.knowledgeClient.getSubjectInfo(s.id);
        const subjectName = subjInfo?.name || s.name;

        for (const ch of detail.chapters) {
          const total = ch.lessons.length;
          await this.chapterProgressRepo.save({
            userId,
            chapterId: ch.id,
            chapterTitle: ch.title,
            subjectId: s.id,
            subjectName,
            totalLessons: total,
            completedLessons: 0,
          });
          result.push({
            chapterId: ch.id,
            chapterTitle: ch.title,
            subjectId: s.id,
            subjectName,
            totalLessons: total,
            completedLessons: 0,
            progressPercent: 0,
          });
        }
      }
    } catch (error: any) {
      this.logger.warn(`初始化章节进度失败: ${error.message}`);
    }
    return result;
  }

  /** 获取章节下的总小结数 */
  private async getChapterTotalLessons(chapterId: string): Promise<number> {
    try {
      const lessons = await this.knowledgeClient.getLessonsByChapterIds([chapterId]);
      return lessons.length;
    } catch {
      return 0;
    }
  }

  private async calculateStreak(userId: string): Promise<number> {
    const records = await this.calendarRepo
      .createQueryBuilder('c')
      .select('DISTINCT c."studyDate"', 'studyDate')
      .where('c."userId" = :userId', { userId })
      .orderBy('c."studyDate"', 'DESC')
      .getRawMany<{ studyDate: string }>();

    if (records.length === 0) return 0;

    const today = this.todayStr();
    const yesterday = this.offsetDate(today, -1);

    // 今天或昨天必须有学习记录才会有连续打卡
    if (records[0].studyDate !== today && records[0].studyDate !== yesterday) {
      return 0;
    }

    let streak = 0;
    let expected = records[0].studyDate;
    for (const r of records) {
      if (r.studyDate === expected) {
        streak++;
        expected = this.offsetDate(expected, -1);
      } else {
        break;
      }
    }
    return streak;
  }

  private offsetDate(dateStr: string, offsetDays: number): string {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  }

  // ===== 路径生成算法 =====

  /** 快速路径：按知识体系排序，取前20个未学的小结 */
  private async generateQuickPath(userId: string): Promise<string[]> {
    const subjects = await this.knowledgeClient.getAllPublishedSubjects();
    const result: string[] = [];
    for (const subject of subjects) {
      const detail = await this.knowledgeClient.getSubjectDetail(subject.id);
      for (const ch of detail.chapters) {
        for (const l of ch.lessons) {
          result.push(l.id);
          if (result.length >= 20) return result;
        }
      }
    }
    return result;
  }

  /** 兴趣路径：基于用户收藏偏好推荐 */
  private async generateInterestPath(userId: string): Promise<string[]> {
    // 获取用户收藏的小结 ID
    const bookmarks = await this.bookmarkRepo.find({ where: { userId }, order: { createdAt: 'DESC' }, take: 10 });
    if (bookmarks.length === 0) {
      // 无收藏，回退到快速路径
      return this.generateQuickPath(userId);
    }

    // 获取收藏的小结所属章节
    const chapterIds = new Set<string>();
    for (const bm of bookmarks) {
      const lesson = await this.knowledgeClient.getLessonInfo(bm.lessonId);
      if (lesson) chapterIds.add(lesson.chapterId);
    }

    // 从这些章节中获取所有小结，排除已收藏的
    const bookmarkedIds = new Set(bookmarks.map((b) => b.lessonId));
    const result: string[] = [];
    for (const chId of chapterIds) {
      const lessons = await this.knowledgeClient.getLessonsByChapterIds([chId]);
      for (const l of lessons) {
        if (!bookmarkedIds.has(l.id)) {
          result.push(l.id);
          if (result.length >= 20) return result;
        }
      }
    }

    // 不足 20 个，补充快速路径
    if (result.length < 20) {
      const quick = await this.generateQuickPath(userId);
      for (const id of quick) {
        if (!result.includes(id)) {
          result.push(id);
          if (result.length >= 20) return result;
        }
      }
    }
    return result;
  }

  /** 补弱路径：基于薄弱点（暂用随机策略，后续可基于错题数据优化） */
  private async generateWeaknessPath(userId: string): Promise<string[]> {
    // 简化实现：随机选取知识体系并返回其部分小结
    const subjects = await this.knowledgeClient.getAllPublishedSubjects();
    if (subjects.length === 0) return [];

    // 取第一个类目的全部小结作为补弱内容
    const detail = await this.knowledgeClient.getSubjectDetail(subjects[0].id);
    const result: string[] = [];
    for (const ch of detail.chapters) {
      for (const l of ch.lessons) {
        result.push(l.id);
        if (result.length >= 20) return result;
      }
    }
    return result;
  }

  /** 批量获取小结详情，组装为 PathLessonItem */
  private async enrichLessonItems(lessonIds: string[]): Promise<PathLessonItem[]> {
    const items: PathLessonItem[] = [];
    for (const id of lessonIds) {
      const lesson = await this.knowledgeClient.getLessonInfo(id);
      if (!lesson) continue;
      const chapter = await this.knowledgeClient.getChapterInfo(lesson.chapterId);
      const subject = chapter ? await this.knowledgeClient.getSubjectInfo(chapter.subjectId) : null;

      items.push({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        chapterId: lesson.chapterId,
        chapterTitle: chapter?.title || '未知章节',
        subjectId: subject?.id || '',
        subjectName: subject?.name || '未知类目',
        knowledgePoint: lesson.knowledgePoint,
      });
    }
    return items;
  }
}
