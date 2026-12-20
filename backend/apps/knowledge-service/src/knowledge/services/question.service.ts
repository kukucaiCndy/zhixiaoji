import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { Question } from '../entities/question.entity';
import { Lesson } from '../entities/lesson.entity';

@Injectable()
export class QuestionService {
  private readonly logger = new Logger(QuestionService.name);

  constructor(
    @InjectRepository(Question)
    private readonly questionRepo: Repository<Question>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
  ) {}

  /**
   * 题目列表（分页 + 多条件筛选）
   */
  async findAll(params: {
    page?: number;
    pageSize?: number;
    subjectId?: string;
    chapterId?: string;
    lessonId?: string;
    type?: string;
    difficulty?: string;
    keyword?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
    const skip = (page - 1) * pageSize;

    const where: FindOptionsWhere<Question> = {};

    if (params.subjectId) where.subjectId = params.subjectId;
    if (params.chapterId) where.chapterId = params.chapterId;
    if (params.lessonId) where.lessonId = params.lessonId;
    if (params.type) where.type = params.type as any;
    if (params.difficulty) where.difficulty = params.difficulty;

    const queryOptions: any = { where, skip, take: pageSize, order: { sortOrder: 'ASC', createdAt: 'DESC' } };

    if (params.keyword) {
      delete queryOptions.where;
      const keywordWhere: FindOptionsWhere<Question>[] = [
        { content: ILike(`%${params.keyword}%`), ...where },
      ];
      queryOptions.where = keywordWhere;
    }

    const [items, total] = await this.questionRepo.findAndCount(queryOptions);

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  /**
   * 题目详情
   */
  async findById(id: string): Promise<Question> {
    const question = await this.questionRepo.findOne({ where: { id } });
    if (!question) {
      throw new NotFoundException('题目不存在');
    }
    return question;
  }

  /**
   * 创建题目（自动根据 lesson 填充 subjectId/chapterId）
   */
  async create(data: {
    type: string;
    content: string;
    options?: Array<{ key: string; text: string }> | null;
    correctAnswer: string;
    explanation?: string | null;
    difficulty?: string;
    lessonId: string;
  }): Promise<Question> {
    const lesson = await this.lessonRepo.findOne({
      where: { id: data.lessonId },
      relations: ['chapter'],
    });
    if (!lesson) {
      throw new NotFoundException('关联小节不存在');
    }

    const question = this.questionRepo.create({
      type: data.type as any,
      content: data.content,
      options: data.options || null,
      correctAnswer: data.correctAnswer,
      explanation: data.explanation || null,
      difficulty: data.difficulty || 'medium',
      subjectId: lesson.chapter.subjectId,
      chapterId: lesson.chapterId,
      lessonId: data.lessonId,
      status: 'draft',
    });

    const saved = await this.questionRepo.save(question);
    this.logger.log(`创建题目: ${saved.id}, lessonId=${data.lessonId}`);
    return saved;
  }

  /**
   * 更新题目
   */
  async update(
    id: string,
    data: {
      type?: string;
      content?: string;
      options?: Array<{ key: string; text: string }> | null;
      correctAnswer?: string;
      explanation?: string | null;
      difficulty?: string;
    },
  ): Promise<Question> {
    const question = await this.findById(id);

    if (data.type !== undefined) question.type = data.type as any;
    if (data.content !== undefined) question.content = data.content;
    if (data.options !== undefined) question.options = data.options;
    if (data.correctAnswer !== undefined) question.correctAnswer = data.correctAnswer;
    if (data.explanation !== undefined) question.explanation = data.explanation;
    if (data.difficulty !== undefined) question.difficulty = data.difficulty;

    const saved = await this.questionRepo.save(question);
    this.logger.log(`更新题目: ${id}`);
    return saved;
  }

  /**
   * 删除题目
   */
  async delete(id: string): Promise<void> {
    const question = await this.findById(id);
    await this.questionRepo.remove(question);
    this.logger.log(`删除题目: ${id}`);
  }
}
