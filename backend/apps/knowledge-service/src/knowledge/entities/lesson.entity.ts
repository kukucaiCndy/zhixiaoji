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
import { Chapter } from './chapter.entity';

/**
 * 小结实体（Lesson）
 * 层级：分类 → 类目 → 章节 → 小结
 * 示例：1.1 什么是Python、1.2 Python开发环境
 *
 * 注意：Lesson 不单独区分上下架状态，
 * 其可见性跟随父级 Subject 的 published/draft 状态。
 */
@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 256 })
  title!: string;

  /** 小结编号，如 "1.1"、"1.2" */
  @Column({ type: 'varchar', length: 16, nullable: true })
  number!: string | null;

  @Index()
  @Column({ type: 'uuid' })
  chapterId!: string;

  @ManyToOne(() => Chapter, (chapter) => chapter.lessons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chapterId' })
  chapter!: Chapter;

  @Column({ type: 'text', nullable: true })
  knowledgePoint!: string | null;

  @Index()
  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  @Column({ type: 'integer', default: 0 })
  unlockPoints!: number;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  htmlUrl!: string | null;

  @Column({ type: 'text', nullable: true })
  latestHtmlContent!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
