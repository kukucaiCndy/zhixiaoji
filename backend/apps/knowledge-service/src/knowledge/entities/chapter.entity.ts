import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Subject } from './subject.entity';
import { Lesson } from './lesson.entity';

/**
 * 章节实体（Chapter）
 * 层级：分类 → 类目 → 章节 → 小结
 * 示例：1.Python简介 2.Python语法学习 3.Python开发基础
 */
@Entity('chapters')
export class Chapter {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 256 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  /** 教学目标 */
  @Column({ type: 'text', nullable: true })
  goal!: string | null;

  /** 章节内容 */
  @Column({ type: 'text', nullable: true })
  content!: string | null;

  @Index()
  @Column({ type: 'uuid' })
  subjectId!: string;

  @ManyToOne(() => Subject, (subject) => subject.chapters, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'subjectId' })
  subject!: Subject;

  @Index()
  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  @Column({ type: 'integer', default: 0 })
  unlockPoints!: number;

  @OneToMany(() => Lesson, (lesson) => lesson.chapter)
  lessons!: Lesson[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
