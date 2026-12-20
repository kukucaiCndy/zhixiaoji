import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum WorkflowTaskStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('workflow_execution_logs')
export class WorkflowExecutionLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  configId!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64 })
  taskId!: string;

  @Column({ type: 'jsonb' })
  inputParams!: Record<string, any>;

  @Column({
    type: 'enum',
    enum: WorkflowTaskStatus,
    default: WorkflowTaskStatus.PENDING,
  })
  status!: WorkflowTaskStatus;

  @Column({ type: 'text', nullable: true })
  outputData!: string | null;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @Column({ type: 'integer', nullable: true })
  executionTimeMs!: number | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
