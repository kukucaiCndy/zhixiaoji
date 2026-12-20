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
import { WorkflowProvider } from './workflow-provider.entity';
import { WorkflowModelConfig } from './workflow-model-config.entity';

export enum WorkflowType {
  CHAPTER_GENERATION = 'chapter_generation',
  SECTION_CONTENT_GENERATION = 'section_content_generation',
  IMAGE_GENERATION = 'image_generation',
  VIDEO_GENERATION = 'video_generation',
  QUESTIONS_GENERATION = 'questions_generation',
}

export enum OutputMode {
  STREAMING = 'streaming',
  NON_STREAMING = 'non_streaming',
}

export enum ProviderType {
  COZE = 'coze',
  PRIVATE = 'private',
}

export enum ThinkingLevel {
  OFF = 'off',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export interface LLMNodeConfig {
  nodeIndex: number;
  nodeName: string;
  modelConfigId: string;
  systemPrompt?: string;
  userPrompt?: string;
}

export interface ResolvedWorkflowConfig {
  config: WorkflowConfig;
  provider: WorkflowProvider;
  modelConfigs: Map<string, WorkflowModelConfig>;
}

@Entity('workflow_configs')
export class WorkflowConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({
    type: 'enum',
    enum: ProviderType,
    default: ProviderType.COZE,
  })
  providerType!: ProviderType;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  providerId!: string | null;

  @ManyToOne(() => WorkflowProvider, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'providerId' })
  provider!: WorkflowProvider | null;

  @Index()
  @Column({
    type: 'enum',
    enum: WorkflowType,
  })
  type!: WorkflowType;

  @Column({ type: 'varchar', length: 128 })
  name!: string;

  @Column({
    type: 'enum',
    enum: OutputMode,
    default: OutputMode.NON_STREAMING,
  })
  outputMode!: OutputMode;

  @Column({ type: 'integer', default: 1 })
  nodeCount!: number;

  @Column({ type: 'varchar', length: 128, nullable: true })
  remoteWorkflowId!: string | null;

  @Column({ type: 'jsonb' })
  nodesConfig!: LLMNodeConfig[];

  @Index()
  @Column({ type: 'varchar', length: 32, default: 'active' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
