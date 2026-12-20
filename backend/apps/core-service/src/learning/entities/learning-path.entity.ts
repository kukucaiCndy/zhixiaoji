import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum PathType {
  QUICK = 'quick',
  INTEREST = 'interest',
  WEAKNESS = 'weakness',
}

@Entity('learning_paths')
@Index(['userId', 'pathType'])
export class LearningPath {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 32 })
  pathType!: PathType;

  /** 推荐的小结 ID 列表 */
  @Column({ type: 'jsonb' })
  lessonIds!: string[];

  @Column({ type: 'timestamptz' })
  generatedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;
}
