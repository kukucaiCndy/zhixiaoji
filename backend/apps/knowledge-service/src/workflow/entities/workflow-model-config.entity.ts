import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('workflow_model_configs')
export class WorkflowModelConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'varchar', length: 128 })
  name!: string;

  @Index()
  @Column({ type: 'varchar', length: 64 })
  llmProvider!: string;

  @Column({ type: 'varchar', length: 64 })
  model!: string;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  baseUrl!: string | null;

  @Column({ type: 'varchar', length: 256 })
  apiKey!: string;

  @Column({ type: 'integer', nullable: true })
  inputMaxTokens!: number | null;

  @Column({ type: 'jsonb', nullable: true })
  inputContextFields!: string[] | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  outputFormat!: string | null;

  @Column({ type: 'integer', nullable: true })
  outputMaxTokens!: number | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  thinkingLevel!: string | null;

  @Index()
  @Column({ type: 'varchar', length: 32, default: 'active' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
