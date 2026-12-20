import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InternalKeyGuard } from '@zhixiaoji/shared';
import { KnowledgeModule } from '../knowledge/knowledge.module';
import { WorkflowProvider } from './entities/workflow-provider.entity';
import { WorkflowConfig } from './entities/workflow-config.entity';
import { WorkflowModelConfig } from './entities/workflow-model-config.entity';
import { WorkflowExecutionLog } from './entities/workflow-execution-log.entity';
import { WorkflowService } from './services/workflow.service';
import { WorkflowController } from './controllers/workflow.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WorkflowProvider,
      WorkflowConfig,
      WorkflowModelConfig,
      WorkflowExecutionLog,
    ]),
    KnowledgeModule,
  ],
  controllers: [WorkflowController],
  providers: [WorkflowService, InternalKeyGuard],
  exports: [WorkflowService],
})
export class WorkflowModule {}
