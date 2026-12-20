import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('user_bookmarks')
@Index(['userId', 'lessonId'], { unique: true })
export class UserBookmark {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  userId!: string;

  /** 关联的小结 ID（knowledge-service 中的 lesson） */
  @Index()
  @Column({ type: 'uuid' })
  lessonId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
