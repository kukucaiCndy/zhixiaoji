import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { WorkflowService } from '../src/workflow/services/workflow.service';
import { WorkflowType } from '../src/workflow/entities/workflow-config.entity';
import { ProviderType } from '../src/workflow/entities/workflow-config.entity';
import { AuthType } from '../src/workflow/entities/workflow-provider.entity';
import { OutputMode } from '../src/workflow/entities/workflow-config.entity';

async function seed() {
  console.log('\n========== 开始写入 Coze 工作流种子数据 ==========\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const workflowService = app.get(WorkflowService);

  try {
    // =============================================
    // 1. 创建 Provider：Coze 平台
    // =============================================
    console.log('[1/3] 创建 Coze 平台 Provider...');

    const provider = await workflowService.createProvider({
      name: 'Coze平台',
      description: '字节跳动旗下 AI Bot 开发平台，提供工作流编排和大模型调用能力',
      endpointUrl: 'https://api.coze.cn/v1/workflow/run',
      authType: AuthType.OAUTH2,
      authConfig: {},
      status: 'active',
    });
    console.log(`  ✅ Provider 创建成功: ${provider.id}\n`);

    // =============================================
    // 2. 创建 ModelConfig：Coze 内置模型
    // =============================================
    console.log('[2/3] 创建 Coze 大模型配置...');

    const modelConfig = await workflowService.createModelConfig({
      name: 'Coze-默认模型',
      llmProvider: 'coze',
      model: 'coze-default',
      apiKey: '__COZE_OAUTH__',
      status: 'active',
    });
    console.log(`  ✅ ModelConfig 创建成功: ${modelConfig.id}\n`);

    // =============================================
    // 3. 创建 WorkflowConfig：大纲生成
    // =============================================
    console.log('[3/3] 创建大纲生成工作流配置...');

    const config = await workflowService.createConfig({
      providerType: ProviderType.COZE,
      providerId: provider.id,
      type: WorkflowType.CHAPTER_GENERATION,
      name: 'Coze大纲生成工作流',
      outputMode: OutputMode.NON_STREAMING,
      remoteWorkflowId: '7641451109291098154',
      nodeCount: 1,
      nodesConfig: [
        {
          nodeIndex: 0,
          nodeName: '大纲生成节点',
          modelConfigId: modelConfig.id,
          systemPrompt: '你是一个专业的知识体系大纲生成助手，请根据用户提供的话题生成结构化的知识大纲。',
          userPrompt: '请为以下话题生成完整的知识体系大纲：{{topic}}',
        },
      ],
      status: 'active',
    });
    console.log(`  ✅ WorkflowConfig 创建成功: ${config.id}`);

    console.log(`\n  配置概要:`);
    console.log(`    remoteWorkflowId = ${config.remoteWorkflowId}`);
    console.log(`    type             = ${config.type}`);
    console.log(`    outputMode       = ${config.outputMode}\n`);

    console.log('========== 种子数据写入完成 ==========\n');
    console.log('如需重新执行请先清理相关数据，或直接通过 API 更新配置。');
  } catch (error: any) {
    console.error('❌ 种子数据写入失败:', error.message);
    console.error(error.stack);
  } finally {
    await app.close();
  }
}

seed();
