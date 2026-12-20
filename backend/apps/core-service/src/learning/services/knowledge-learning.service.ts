import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserLearningStats } from '../entities/user-learning-stats.entity';
import { UserBookmark } from '../entities/user-bookmark.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { KnowledgeClientService } from './knowledge-client.service';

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

@Injectable()
export class KnowledgeLearningService {
  private readonly logger = new Logger(KnowledgeLearningService.name);

  constructor(
    @InjectRepository(UserLearningStats)
    private readonly statsRepo: Repository<UserLearningStats>,
    @InjectRepository(UserBookmark)
    private readonly bookmarkRepo: Repository<UserBookmark>,
    @InjectRepository(UserProgress)
    private readonly progressRepo: Repository<UserProgress>,
    private readonly knowledgeClient: KnowledgeClientService,
  ) {}

  // ===== 学习统计 =====

  async getStudyStats(userId: string): Promise<StudyStats> {
    let stats = await this.statsRepo.findOne({ where: { userId } });
    if (!stats) {
      return { toLearn: 0, toReview: 0, mastered: 0, accuracy: 0 };
    }

    // 获取全部已发布的小结数
    const subjects = await this.knowledgeClient.getAllPublishedSubjects();
    let totalLessons = 0;
    for (const s of subjects) {
      const detail = await this.knowledgeClient.getSubjectDetail(s.id);
      for (const ch of detail.chapters) {
        totalLessons += ch.lessons.length;
      }
    }

    const toLearn = Math.max(0, totalLessons - stats.totalLessonsCompleted);
    const mastered = stats.totalLessonsCompleted;
    // toReview 简化：取用户已学习但可能需要复习的数量（暂用学习完成数10%）
    const toReview = Math.ceil(mastered * 0.1);

    const accuracy = stats.totalQuizzesAnswered > 0
      ? Math.round((stats.totalQuizCorrect / stats.totalQuizzesAnswered) * 100)
      : 0;

    return { toLearn, toReview, mastered, accuracy };
  }

  // ===== 学习进度（按 Category 维度） =====

  async getStudyProgress(userId: string): Promise<StudyProgressItem[]> {
    // 从 UserProgress 表读取（markLearned 时同步写入）
    const rows = await this.progressRepo.find({
      where: { userId },
      order: { categoryName: 'ASC' },
    });

    if (rows.length === 0) {
      // 首次查询：初始化进度表
      return this.initProgress(userId);
    }

    return rows.map((r) => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      totalLessons: r.totalLessons,
      completedLessons: r.completedLessons,
    }));
  }

  // ===== 推荐内容 =====

  async getRecommendations(userId: string): Promise<RecommendationItem[]> {
    const result: RecommendationItem[] = [];

    // 1. 续学入口
    const stats = await this.statsRepo.findOne({ where: { userId } });
    if (stats?.lastLessonId) {
      const lesson = await this.knowledgeClient.getLessonInfo(stats.lastLessonId);
      if (lesson) {
        const chapter = await this.knowledgeClient.getChapterInfo(lesson.chapterId);
        result.push({
          id: lesson.id,
          title: lesson.title,
          icon: '📖',
          description: chapter ? `继续学习「${chapter.title}」` : '继续学习',
          type: 'lesson',
          targetId: lesson.id,
        });
      }
    }

    // 2. 基于收藏的兴趣推荐
    const bookmarks = await this.bookmarkRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 3,
    });

    if (bookmarks.length > 0) {
      const subjects = await this.knowledgeClient.getAllPublishedSubjects();
      if (subjects.length > 0) {
        result.push({
          id: subjects[0].id,
          title: subjects[0].name,
          icon: '🎯',
          description: '基于你的兴趣推荐',
          type: 'subject',
          targetId: subjects[0].id,
        });
      }
    }

    // 3. 最新知识体系推荐（取第一个已发布的 subject）
    const subjects = await this.knowledgeClient.getAllPublishedSubjects();
    if (subjects.length > 0 && result.length < 2) {
      result.push({
        id: subjects[0].id,
        title: subjects[0].name,
        icon: '🆕',
        description: '探索新知识',
        type: 'subject',
        targetId: subjects[0].id,
      });
    }

    return result;
  }

  // ===== 私有方法 =====

  /** 首次查询进度时初始化 UserProgress 表（无 completedLessons，仅填充 totalLessons） */
  private async initProgress(userId: string): Promise<StudyProgressItem[]> {
    const result: StudyProgressItem[] = [];

    try {
      const categories = await this.knowledgeClient.getVisibleCategories();
      for (const cat of categories) {
        const subjects = await this.knowledgeClient.getPublishedSubjectsByCategory(cat.id);
        let totalLessons = 0;
        for (const s of subjects) {
          const detail = await this.knowledgeClient.getSubjectDetail(s.id);
          for (const ch of detail.chapters) {
            totalLessons += ch.lessons.length;
          }
        }

        await this.progressRepo.save({
          userId,
          categoryId: cat.id,
          categoryName: cat.name,
          totalLessons,
          completedLessons: 0,
        });

        result.push({
          categoryId: cat.id,
          categoryName: cat.name,
          totalLessons,
          completedLessons: 0,
        });
      }
    } catch (error: any) {
      this.logger.warn(`初始化 UserProgress 失败: ${error.message}`);
    }

    return result;
  }

}

