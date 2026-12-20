import { Module } from '@nestjs/common';
import { CoreCommonModule } from '../common/common.module';
import { WorkflowProxyController } from './workflow-proxy.controller';
import { KnowledgeProxyController } from './knowledge-proxy.controller';
import { AuthProxyController } from './auth-proxy.controller';
import { StaticFilesProxyController } from './static-files-proxy.controller';

@Module({
  imports: [CoreCommonModule],
  controllers: [WorkflowProxyController, KnowledgeProxyController, AuthProxyController, StaticFilesProxyController],
})
export class WorkflowProxyModule {}
