import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * 用户在各分类下的学习进度（缓存表）
 * markLearned 时同步更新，避免每次查询都调 knowledge-service 实时计算
 */
@Entity('user_progress')
@Index(['userId', 'categoryId'], { unique: true })
export class UserProgress {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  userId!: string;

  /** knowledge-service 中 categories 表的 id */
  @Column({ type: 'uuid' })
  categoryId!: string;

  @Column({ type: 'varchar', length: 256 })
  categoryName!: string;

  @Column({ type: 'integer', default: 0 })
  totalLessons!: number;

  @Column({ type: 'integer', default: 0 })
  completedLessons!: number;

  @UpdateDateColumn()
  updatedAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;
}
