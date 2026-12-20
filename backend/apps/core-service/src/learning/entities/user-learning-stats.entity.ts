import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('user_learning_stats')
export class UserLearningStats {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'integer', default: 0 })
  totalStudyDays!: number;

  @Column({ type: 'integer', default: 0 })
  totalLessonsCompleted!: number;

  @Column({ type: 'integer', default: 0 })
  totalQuizzesAnswered!: number;

  @Column({ type: 'integer', default: 0 })
  totalQuizCorrect!: number;

  /** 最近学习的小结 ID，用于续学入口 */
  @Column({ type: 'uuid', nullable: true })
  lastLessonId!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  lastStudyAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
