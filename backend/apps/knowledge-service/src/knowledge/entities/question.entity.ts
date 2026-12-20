import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Subject } from './subject.entity';
import { Chapter } from './chapter.entity';
import { Lesson } from './lesson.entity';

/**
 * 题目类型
 */
export enum QuestionType {
  /** 单选题 */
  SINGLE_CHOICE = 'single_choice',
  /** 多选题 */
  MULTIPLE_CHOICE = 'multiple_choice',
  /** 判断题 */
  TRUE_FALSE = 'true_false',
}

/**
 * 题目选项
 */
export interface QuestionOption {
  /** 选项标识，如 "A"、"B" */
  key: string;
  /** 选项文本 */
  text: string;
}

/**
 * 题目实体
 *
 * 题目管理与知识体系层级完全对齐：Category → Subject → Chapter → Lesson → Question。
 * 每道题目必定归属于某个小节（Lesson），每个小节建议生成约 10 道题目供用户练习。
 *
 * 题目来源：通过 AI 工作流（questions_generation）基于某个类目的全部章节和小节内容批量生成。
 * subjectId / chapterId 为冗余字段，由创建时根据 lesson 的所属关系自动填充，便于跨层级查询。
 */
@Entity('questions')
export class Question {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** 题目类型：单选 / 多选 / 判断 */
  @Index()
  @Column({
    type: 'enum',
    enum: QuestionType,
  })
  type!: QuestionType;

  /** 题干内容 */
  @Column({ type: 'text' })
  content!: string;

  /** 选项列表（jsonb），单选/多选题使用。格式：[{key: "A", text: "选项内容"}, ...] */
  @Column({ type: 'jsonb', nullable: true })
  options!: QuestionOption[] | null;

  /**
   * 正确答案
   * - 单选题：选项 key，如 "A"
   * - 多选题：选项 key 数组，如 ["A","C"]
   * - 判断题："true" / "false"
   */
  @Column({ type: 'varchar', length: 512 })
  correctAnswer!: string;

  /** 答案解析 */
  @Column({ type: 'text', nullable: true })
  explanation!: string | null;

  /** 难度 */
  @Index()
  @Column({ type: 'varchar', length: 32, default: 'medium' })
  difficulty!: string;

  /** 所属类目（冗余字段，由 lesson → chapter → subject 推导） */
  @Index()
  @Column({ type: 'uuid' })
  subjectId!: string;

  @ManyToOne(() => Subject, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'subjectId' })
  subject!: Subject;

  /** 所属章节（冗余字段，由 lesson → chapter 推导） */
  @Index()
  @Column({ type: 'uuid' })
  chapterId!: string;

  @ManyToOne(() => Chapter, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chapterId' })
  chapter!: Chapter;

  /** 所属小节（每道题目必定关联一个小节） */
  @Index()
  @Column({ type: 'uuid' })
  lessonId!: string;

  @ManyToOne(() => Lesson, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lessonId' })
  lesson!: Lesson;

  /** 排序（小节内排序） */
  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  /** 状态：draft（草稿）/ published（已发布） */
  @Index()
  @Column({ type: 'varchar', length: 32, default: 'draft' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
