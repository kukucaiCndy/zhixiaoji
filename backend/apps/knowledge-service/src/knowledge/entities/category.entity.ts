import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { Subject } from './subject.entity';

/**
 * 分类实体（Category）
 * 层级：分类 → 类目 → 章节 → 小结
 * 示例：编程语言、计算机、硬件
 */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 256 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  icon!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Index()
  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  /** visible=展示, hidden=隐藏 */
  @Index()
  @Column({ type: 'varchar', length: 32, default: 'visible' })
  status!: string;

  @OneToMany(() => Subject, (subject) => subject.category)
  subjects!: Subject[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
