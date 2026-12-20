import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere, In, Not } from 'typeorm';
import { Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { WorkflowProvider } from '../entities/workflow-provider.entity';
import { WorkflowConfig, LLMNodeConfig, ProviderType } from '../entities/workflow-config.entity';
import { WorkflowModelConfig } from '../entities/workflow-model-config.entity';
import { WorkflowExecutionLog, WorkflowTaskStatus } from '../entities/workflow-execution-log.entity';
import { CozeOAuthService } from '../../coze-oauth/coze-oauth.service';
import {
  CreateProviderDto,
  UpdateProviderDto,
  ProviderQueryDto,
  CreateConfigDto,
  UpdateConfigDto,
  ConfigQueryDto,
  CreateModelConfigDto,
  UpdateModelConfigDto,
  ModelConfigQueryDto,
  ExecutionQueryDto,
} from '../dto/workflow.dto';

@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(
    @InjectRepository(WorkflowProvider)
    private readonly providerRepository: Repository<WorkflowProvider>,
    @InjectRepository(WorkflowConfig)
    private readonly configRepository: Repository<WorkflowConfig>,
    @InjectRepository(WorkflowModelConfig)
    private readonly modelConfigRepository: Repository<WorkflowModelConfig>,
    @InjectRepository(WorkflowExecutionLog)
    private readonly executionLogRepository: Repository<WorkflowExecutionLog>,
    private readonly cozeOAuthService: CozeOAuthService,
  ) {}

  // ==============================
  // Provider 相关方法
  // ==============================

  async getProviderCount(): Promise<number> {
    return this.providerRepository.count({ where: { status: 'active' } });
  }

  async listProviders(query: ProviderQueryDto) {
    const { page = 1, pageSize = 20, status, keyword } = query;

    const where: FindOptionsWhere<WorkflowProvider> = {};
    if (status) {
      where.status = status;
    }

    const [items, total] = await this.providerRepository.findAndCount({
      where: keyword
        ? [
            { ...where, name: Like(`%${keyword}%`) },
            { ...where, description: Like(`%${keyword}%`) },
          ]
        : where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async getProviderById(id: string): Promise<WorkflowProvider> {
    const provider = await this.providerRepository.findOne({ where: { id } });
    if (!provider) {
      throw new NotFoundException('工作流供应商不存在');
    }
    return provider;
  }

  async createProvider(dto: CreateProviderDto): Promise<WorkflowProvider> {
    const provider = this.providerRepository.create(dto);
    return this.providerRepository.save(provider);
  }

  async updateProvider(id: string, dto: UpdateProviderDto): Promise<WorkflowProvider> {
    await this.getProviderById(id);
    await this.providerRepository.update(id, dto);
    const updated = await this.getProviderById(id);
    return updated;
  }

  async deleteProvider(id: string): Promise<void> {
    const provider = await this.getProviderById(id);
    await this.providerRepository.remove(provider);
  }

  async updateProviderStatus(id: string, status: string): Promise<WorkflowProvider> {
    await this.getProviderById(id);
    await this.providerRepository.update(id, { status });
    return this.getProviderById(id);
  }

  // ==============================
  // Config 相关方法
  // ==============================

  async getConfigCount(): Promise<number> {
    return this.configRepository.count({ where: { status: 'active' } });
  }

  async listConfigs(query: ConfigQueryDto) {
    const { page = 1, pageSize = 20, providerId, type, status, keyword } = query;

    const where: FindOptionsWhere<WorkflowConfig> = {};
    if (providerId) {
      where.providerId = providerId;
    }
    if (type) {
      where.type = type;
    }
    if (status) {
      where.status = status;
    }

    const [items, total] = await this.configRepository.findAndCount({
      where: keyword
        ? [
            { ...where, name: Like(`%${keyword}%`) },
          ]
        : where,
      relations: ['provider'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      items: await this.resolveConfigsModelDetails(items),
      total,
      page,
      pageSize,
    };
  }

  async getConfigById(id: string): Promise<WorkflowConfig> {
    const config = await this.configRepository.findOne({
      where: { id },
      relations: ['provider'],
    });
    if (!config) {
      throw new NotFoundException('工作流配置不存在');
    }
    return this.resolveConfigModelDetails(config);
  }

  async createConfig(dto: CreateConfigDto): Promise<WorkflowConfig> {
    const config = this.configRepository.create(dto);
    const saved = await this.configRepository.save(config);
    return this.getConfigById(saved.id);
  }

  async updateConfig(id: string, dto: UpdateConfigDto): Promise<WorkflowConfig> {
    const existing = await this.configRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('工作流配置不存在');
    }
    await this.configRepository.update(id, dto);
    return this.getConfigById(id);
  }

  async deleteConfig(id: string): Promise<void> {
    const config = await this.configRepository.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException('工作流配置不存在');
    }
    await this.configRepository.remove(config);
  }

  async updateConfigStatus(id: string, status: string): Promise<WorkflowConfig> {
    const config = await this.configRepository.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException('工作流配置不存在');
    }

    if (status === 'active') {
      await this.configRepository.update(
        { type: config.type, status: 'active', id: Not(id) },
        { status: 'inactive' },
      );
      await this.configRepository.update(id, { status: 'active' });
    } else {
      await this.configRepository.update(id, { status });
    }

    return this.getConfigById(id);
  }

  async getConfigsByProviderId(providerId: string) {
    const configs = await this.configRepository.find({
      where: { providerId, status: 'active' },
      order: { createdAt: 'DESC' },
    });
    return configs;
  }

  async getConfigsByType(type: string) {
    const configs = await this.configRepository.find({
      where: { type: type as any, status: 'active' },
      relations: ['provider'],
      order: { createdAt: 'DESC' },
    });
    return this.resolveConfigsModelDetails(configs);
  }

  // ==============================
  // ModelConfig 相关方法
  // ==============================

  async listModelConfigs(query: ModelConfigQueryDto) {
    const { page = 1, pageSize = 20, llmProvider, status, keyword } = query;

    const where: FindOptionsWhere<WorkflowModelConfig> = {};
    if (llmProvider) {
      where.llmProvider = llmProvider;
    }
    if (status) {
      where.status = status;
    }

    const [items, total] = await this.modelConfigRepository.findAndCount({
      where: keyword
        ? [
            { ...where, name: Like(`%${keyword}%`) },
            { ...where, llmProvider: Like(`%${keyword}%`) },
            { ...where, model: Like(`%${keyword}%`) },
          ]
        : where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async getModelConfigById(id: string): Promise<WorkflowModelConfig> {
    const modelConfig = await this.modelConfigRepository.findOne({ where: { id } });
    if (!modelConfig) {
      throw new NotFoundException('大模型配置不存在');
    }
    return modelConfig;
  }

  async createModelConfig(dto: CreateModelConfigDto): Promise<WorkflowModelConfig> {
    const modelConfig = this.modelConfigRepository.create(dto);
    return this.modelConfigRepository.save(modelConfig);
  }

  async updateModelConfig(id: string, dto: UpdateModelConfigDto): Promise<WorkflowModelConfig> {
    await this.getModelConfigById(id);
    await this.modelConfigRepository.update(id, dto);
    return this.getModelConfigById(id);
  }

  async deleteModelConfig(id: string): Promise<void> {
    const modelConfig = await this.getModelConfigById(id);
    await this.modelConfigRepository.remove(modelConfig);
  }

  async updateModelConfigStatus(id: string, status: string): Promise<WorkflowModelConfig> {
    await this.getModelConfigById(id);
    await this.modelConfigRepository.update(id, { status });
    return this.getModelConfigById(id);
  }

  async resolveConfigModelDetails(config: WorkflowConfig): Promise<WorkflowConfig> {
    return (await this.resolveConfigsModelDetails([config]))[0];
  }

  // ==============================
  // 工作流执行
  // ==============================

  async executeWorkflowByTypeStream(
    type: string,
    inputParams: Record<string, any>,
    onEvent: (event: { type: string; taskId?: string; attempt?: number; maxAttempts?: number; data?: any; error?: string; executionTimeMs?: number }) => void,
  ): Promise<void> {
    const lookupType = type;

    const configs = await this.configRepository.find({
      where: { type: lookupType as any, status: 'active' },
      relations: ['provider'],
    });

    if (configs.length === 0) {
      throw new NotFoundException(`没有启用的 ${type} 类型工作流配置`);
    }

    const config = configs[0];
    const taskId = randomUUID();
    const startTime = Date.now();

    await this.executionLogRepository.save({
      configId: config.id,
      taskId,
      inputParams,
      status: WorkflowTaskStatus.PENDING,
    });

    onEvent({ type: 'started', taskId });

    await this.executionLogRepository.update(
      { taskId },
      { status: WorkflowTaskStatus.RUNNING },
    );

    const heartbeatMs = 15000;
    const heartbeatInterval = setInterval(() => {
      onEvent({ type: 'ping', taskId });
    }, heartbeatMs);

    let outputData: any = null;

    try {
      outputData = await this.runWorkflowStream(
        taskId,
        config,
        inputParams,
        (chunk) => {
          onEvent({ type: 'progress', taskId, data: chunk });
        },
        () => {
          onEvent({ type: 'ping', taskId });
        },
      );

      clearInterval(heartbeatInterval);

      const executionTimeMs = Date.now() - startTime;

      await this.executionLogRepository.update(
        { taskId },
        {
          status: WorkflowTaskStatus.COMPLETED,
          outputData: JSON.stringify(outputData),
          errorMessage: null,
          executionTimeMs,
        },
      );

      onEvent({
        type: 'completed',
        taskId,
        data: outputData,
        executionTimeMs,
      });

      this.logger.log(`工作流执行成功 taskId=${taskId}, 耗时=${executionTimeMs}ms`);
    } catch (error: any) {
      clearInterval(heartbeatInterval);

      const errorMessage = error.message || '工作流执行失败';
      const executionTimeMs = Date.now() - startTime;

      this.logger.error(`工作流执行失败 taskId=${taskId}: ${errorMessage}`, error.stack);

      await this.executionLogRepository.update(
        { taskId },
        {
          status: WorkflowTaskStatus.FAILED,
          errorMessage,
          executionTimeMs,
        },
      );

      throw error;
    }
  }

  /**
   * 流式执行 Coze 工作流 — 直接透传 Coze SSE 事件，无需轮询
   */
  private async runWorkflowStream(
    taskId: string,
    config: WorkflowConfig,
    inputParams: Record<string, any>,
    onChunk: (data: any) => void,
    onPing?: () => void,
  ): Promise<any> {
    const isCoze = config.providerType === ProviderType.COZE;

    let streamUrl: string;
    let token: string;
    let authHeader = 'Authorization';
    let authPrefix = 'Bearer';

    if (isCoze) {
      streamUrl = 'https://api.coze.cn/v1/workflow/stream_run';
      token = await this.cozeOAuthService.getCurrentAccessToken();
      this.logger.log(`使用 Coze 平台(自动配置) 调用流式工作流 taskId=${taskId}`);
    } else {
      const provider = config.provider;
      if (!provider || !provider.endpointUrl) {
        throw new Error('供应商未配置 endpointUrl');
      }
      streamUrl = provider.endpointUrl.replace(/\/run$/, '/stream_run');

      if (provider.authType === 'oauth2') {
        token = await this.cozeOAuthService.getCurrentAccessToken();
      } else {
        token = provider.authConfig?.token || provider.authConfig?.apiKey || '';
        authHeader = provider.authConfig?.headerName || 'Authorization';
        authPrefix = provider.authConfig?.prefix || 'Bearer';
      }
    }
    const body = JSON.stringify({
      workflow_id: config.remoteWorkflowId,
      parameters: inputParams,
    });

    this.logger.log(`触发 Coze 工作流(流式 SSE): ${streamUrl}, taskId=${taskId}, params=${JSON.stringify(inputParams)}`);

    const response = await fetch(streamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [authHeader]: `${authPrefix} ${token}`,
      },
      body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Coze HTTP ${response.status}: ${errorText}`);
    }

    if (!response.body) {
      throw new Error('Coze 未返回响应体');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalOutput: any = null;
    let currentEvent = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
            this.logger.log(`Coze SSE event: ${currentEvent}`);
          } else if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            try {
              const data = JSON.parse(dataStr);

              if (currentEvent === 'Message') {
                // 详细日志：诊断 Coze 返回的数据结构
                this.logger.log(`Coze Message keys: ${Object.keys(data).join(', ')}`);
                this.logger.log(`Coze Message node_is_finish=${data.node_is_finish}, nodeIsFinish=${data.nodeIsFinish}, is_finish=${data.is_finish}`);
                this.logger.log(`Coze Message content type=${typeof data.content}, preview=${JSON.stringify(data.content)?.substring(0, 200)}`);
                onChunk(data);
                // Coze 字段可能为 node_is_finish / nodeIsFinish / is_finish
                const isFinish = data.node_is_finish || data.nodeIsFinish || data.is_finish;
                if (isFinish) {
                  finalOutput = data.content;
                  this.logger.log(`Coze Message node_is_finish=true, captured finalOutput=${typeof finalOutput}`);
                }
              } else if (currentEvent === 'Error') {
                throw new Error(
                  `Coze 工作流返回错误: code=${data.error_code || data.errorCode}, ${data.error_message || data.errorMessage}`,
                );
              } else if (currentEvent === 'Done') {
                this.logger.log(`Coze Done data: ${JSON.stringify(data)}`);
              } else if (currentEvent === 'PING' || currentEvent === 'Interrupt') {
                onPing?.();
              }
            } catch (e: any) {
              if (e.message?.startsWith('Coze 工作流返回错误')) throw e;
              // 跳过无法解析的数据行
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    if (finalOutput && typeof finalOutput === 'string') {
      try {
        return JSON.parse(finalOutput);
      } catch {
        return finalOutput;
      }
    }

    return finalOutput;
  }

  async getExecutionTask(taskId: string): Promise<WorkflowExecutionLog> {
    const task = await this.executionLogRepository.findOne({ where: { taskId } });
    if (!task) {
      throw new NotFoundException('执行记录不存在');
    }
    return task;
  }

  async listExecutionLogs(query: ExecutionQueryDto) {
    const { page = 1, pageSize = 20, configId, status } = query;

    const where: FindOptionsWhere<WorkflowExecutionLog> = {};
    if (configId) {
      where.configId = configId;
    }
    if (status) {
      where.status = status as WorkflowTaskStatus;
    }

    const [items, total] = await this.executionLogRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async getModelsByProvider(provider: string): Promise<string[]> {
    const configs = await this.modelConfigRepository.find({
      where: { llmProvider: provider, status: 'active' },
      select: ['model'],
      order: { model: 'ASC' },
    });

    const models = [...new Set(configs.map((c) => c.model))];
    return models;
  }

  private async resolveConfigsModelDetails(configs: WorkflowConfig[]): Promise<WorkflowConfig[]> {
    const allModelConfigIds = configs.flatMap((c) =>
      c.nodesConfig.map((n) => n.modelConfigId),
    );
    const uniqueIds = [...new Set(allModelConfigIds)].filter((id) => id && id.length > 0);
    if (uniqueIds.length === 0) {
      return configs;
    }

    const modelConfigs = await this.modelConfigRepository.find({
      where: { id: In(uniqueIds) },
    });
    const modelConfigMap = new Map(modelConfigs.map((m) => [m.id, m]));

    return configs.map((config) => ({
      ...config,
      nodesConfig: config.nodesConfig.map((node) => ({
        ...node,
        modelConfig: modelConfigMap.get(node.modelConfigId) || null,
      })),
    })) as WorkflowConfig[];
  }
}
