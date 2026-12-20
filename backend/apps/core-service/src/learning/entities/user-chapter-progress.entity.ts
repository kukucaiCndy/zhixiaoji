import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * 用户在各章节下的学习进度（按章节维度）
 * markLearned 时同步更新：completedLessons / totalLessons = 百分比
 */
@Entity('user_chapter_progress')
@Index(['userId', 'chapterId'], { unique: true })
export class UserChapterProgress {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  userId!: string;

  /** knowledge-service 中 chapters 表的 id */
  @Column({ type: 'uuid' })
  chapterId!: string;

  @Column({ type: 'varchar', length: 256 })
  chapterTitle!: string;

  /** 父级 Subject ID */
  @Column({ type: 'uuid' })
  subjectId!: string;

  @Column({ type: 'varchar', length: 256 })
  subjectName!: string;

  @Column({ type: 'integer', default: 0 })
  totalLessons!: number;

  @Column({ type: 'integer', default: 0 })
  completedLessons!: number;

  @UpdateDateColumn()
  updatedAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;
}
