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
import { Category } from './category.entity';
import { Chapter } from './chapter.entity';

/**
 * 类目实体（Subject）
 * 层级：分类 → 类目 → 章节 → 小结
 * 示例：Python、C++、HTML、JavaScript
 */
@Entity('subjects')
export class Subject {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 256 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  icon!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Index()
  @Column({ type: 'uuid' })
  categoryId!: string;

  @ManyToOne(() => Category, (category) => category.subjects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'categoryId' })
  category!: Category;

  @Column({ type: 'varchar', length: 32, default: 'beginner' })
  difficulty!: string;

  @Index()
  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  /** draft=草稿, published=已发布 */
  @Index()
  @Column({ type: 'varchar', length: 32, default: 'draft' })
  status!: string;

  @OneToMany(() => Chapter, (chapter) => chapter.subject)
  chapters!: Chapter[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
