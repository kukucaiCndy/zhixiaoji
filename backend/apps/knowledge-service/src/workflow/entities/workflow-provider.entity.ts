import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum AuthType {
  API_KEY = 'api_key',
  OAUTH2 = 'oauth2',
  BEARER_TOKEN = 'bearer_token',
  CUSTOM = 'custom',
}

@Entity('workflow_providers')
export class WorkflowProvider {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 128, unique: true })
  name!: string;

  @Column({ type: 'varchar', length: 512, nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 1024 })
  endpointUrl!: string;

  @Column({
    type: 'enum',
    enum: AuthType,
    default: AuthType.API_KEY,
  })
  authType!: AuthType;

  @Column({ type: 'jsonb', nullable: true })
  authConfig!: Record<string, any> | null;

  @Index()
  @Column({ type: 'varchar', length: 32, default: 'active' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
