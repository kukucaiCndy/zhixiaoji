import type { HttpClient } from '../client/http-client';
import type { ApiResponse, PaginatedData } from '../types/common';
import type {
  WorkflowProvider,
  WorkflowModelConfig,
  WorkflowConfig,
  WorkflowExecutionLog,
  ProviderQueryParams,
  ConfigQueryParams,
  ModelConfigQueryParams,
  ExecutionQueryParams,
  CreateProviderRequest,
  UpdateProviderRequest,
  CreateModelConfigRequest,
  UpdateModelConfigRequest,
  CreateConfigRequest,
  UpdateConfigRequest,
  ExecuteWorkflowRequest,
  ExecuteWorkflowStreamEvent,
} from '../types/workflow';
import {
  validateRequired,
  validateString,
  validateEnum,
  validatePositiveInteger,
  validateIntegerRange,
  validateUuid,
  combineValidations,
} from '../utils/validator';
import { assertValidation, wrapApiError } from '../utils/error';
import { isLoggerEnabled } from '../utils/logger';

export class WorkflowApi {
  constructor(private readonly client: HttpClient) {}

  async getProviderCount(): Promise<ApiResponse<{ count: number }>> {
    try {
      return await this.client.get('/workflow/providers/count');
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/providers/count');
    }
  }

  async listProviders(params?: ProviderQueryParams): Promise<ApiResponse<PaginatedData<WorkflowProvider>>> {
    if (params) {
      var validations = [];
      if (params.page !== undefined) validations.push(validatePositiveInteger(params.page, 'page'));
      if (params.pageSize !== undefined) validations.push(validateIntegerRange(params.pageSize, 'pageSize', 1, 100));
      assertValidation(combineValidations.apply(null, validations));
    }
    try {
      return await this.client.get('/workflow/providers', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/providers');
    }
  }

  async getProvider(id: string): Promise<ApiResponse<WorkflowProvider>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/workflow/providers/' + id);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/providers/' + id);
    }
  }

  async createProvider(data: CreateProviderRequest): Promise<ApiResponse<WorkflowProvider>> {
    assertValidation(combineValidations(
      validateRequired(data?.name, 'name'),
      validateString(data?.name, 'name', 1, 128),
      validateRequired(data?.endpointUrl, 'endpointUrl'),
      validateString(data?.endpointUrl, 'endpointUrl', 1, 512),
      validateRequired(data?.authType, 'authType'),
      validateEnum(data?.authType, 'authType', ['api_key', 'oauth2', 'bearer_token', 'custom']),
    ));
    try {
      return await this.client.post('/workflow/providers', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/workflow/providers');
    }
  }

  async updateProvider(id: string, data: UpdateProviderRequest): Promise<ApiResponse<WorkflowProvider>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/workflow/providers/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/workflow/providers/' + id);
    }
  }

  async deleteProvider(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/workflow/providers/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/workflow/providers/' + id);
    }
  }

  async getProviderConfigs(providerId: string): Promise<ApiResponse<WorkflowConfig[]>> {
    assertValidation(combineValidations(validateRequired(providerId, 'providerId'), validateUuid(providerId, 'providerId')));
    try {
      return await this.client.get('/workflow/providers/' + providerId + '/configs');
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/providers/' + providerId + '/configs');
    }
  }

  async getConfigCount(): Promise<ApiResponse<{ count: number }>> {
    try {
      return await this.client.get('/workflow/configs/count');
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/configs/count');
    }
  }

  async listConfigs(params?: ConfigQueryParams): Promise<ApiResponse<PaginatedData<WorkflowConfig>>> {
    if (params) {
      var validations = [];
      if (params.page !== undefined) validations.push(validatePositiveInteger(params.page, 'page'));
      if (params.pageSize !== undefined) validations.push(validateIntegerRange(params.pageSize, 'pageSize', 1, 100));
      if (params.type !== undefined) {
        validations.push(validateEnum(params.type, 'type', [
          'chapter_generation', 'section_content_generation', 'image_generation', 'video_generation', 'questions_generation',
        ]));
      }
      assertValidation(combineValidations.apply(null, validations));
    }
    try {
      return await this.client.get('/workflow/configs', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/configs');
    }
  }

  async getConfig(id: string): Promise<ApiResponse<WorkflowConfig>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/workflow/configs/' + id);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/configs/' + id);
    }
  }

  async createConfig(data: CreateConfigRequest): Promise<ApiResponse<WorkflowConfig>> {
    assertValidation(combineValidations(
      validateRequired(data?.type, 'type'),
      validateEnum(data?.type, 'type', [
        'chapter_generation', 'section_content_generation', 'image_generation', 'video_generation', 'questions_generation',
      ]),
      validateRequired(data?.name, 'name'),
      validateString(data?.name, 'name', 1, 128),
      validateRequired(data?.nodeCount, 'nodeCount'),
      validatePositiveInteger(data?.nodeCount, 'nodeCount'),
      validateRequired(data?.nodesConfig, 'nodesConfig'),
    ));
    try {
      return await this.client.post('/workflow/configs', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/workflow/configs');
    }
  }

  async updateConfig(id: string, data: UpdateConfigRequest): Promise<ApiResponse<WorkflowConfig>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/workflow/configs/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/workflow/configs/' + id);
    }
  }

  async deleteConfig(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/workflow/configs/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/workflow/configs/' + id);
    }
  }

  async getConfigsByType(type: string): Promise<ApiResponse<WorkflowConfig[]>> {
    try {
      return await this.client.get('/workflow/configs/by-type/' + type);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/configs/by-type/' + type);
    }
  }

  async listModelConfigs(params?: ModelConfigQueryParams): Promise<ApiResponse<PaginatedData<WorkflowModelConfig>>> {
    if (params) {
      var validations = [];
      if (params.page !== undefined) validations.push(validatePositiveInteger(params.page, 'page'));
      if (params.pageSize !== undefined) validations.push(validateIntegerRange(params.pageSize, 'pageSize', 1, 100));
      assertValidation(combineValidations.apply(null, validations));
    }
    try {
      return await this.client.get('/workflow/model-configs', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/model-configs');
    }
  }

  async getModelConfig(id: string): Promise<ApiResponse<WorkflowModelConfig>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.get('/workflow/model-configs/' + id);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/model-configs/' + id);
    }
  }

  async createModelConfig(data: CreateModelConfigRequest): Promise<ApiResponse<WorkflowModelConfig>> {
    assertValidation(combineValidations(
      validateRequired(data?.name, 'name'),
      validateString(data?.name, 'name', 1, 128),
      validateRequired(data?.llmProvider, 'llmProvider'),
      validateString(data?.llmProvider, 'llmProvider', 1, 64),
      validateRequired(data?.model, 'model'),
      validateString(data?.model, 'model', 1, 64),
      validateRequired(data?.apiKey, 'apiKey'),
      validateString(data?.apiKey, 'apiKey', 1, 256),
    ));
    try {
      return await this.client.post('/workflow/model-configs', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/workflow/model-configs');
    }
  }

  async updateModelConfig(id: string, data: UpdateModelConfigRequest): Promise<ApiResponse<WorkflowModelConfig>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.put('/workflow/model-configs/' + id, data);
    } catch (error) {
      return wrapApiError(error, 'PUT', '/workflow/model-configs/' + id);
    }
  }

  async deleteModelConfig(id: string): Promise<ApiResponse<null>> {
    assertValidation(combineValidations(validateRequired(id, 'id'), validateUuid(id, 'id')));
    try {
      return await this.client.delete('/workflow/model-configs/' + id);
    } catch (error) {
      return wrapApiError(error, 'DELETE', '/workflow/model-configs/' + id);
    }
  }

  async listModels(provider: string): Promise<ApiResponse<string[]>> {
    assertValidation(combineValidations(validateRequired(provider, 'provider'), validateString(provider, 'provider', 1, 64)));
    try {
      return await this.client.get('/workflow/models', { provider: provider });
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/models?provider=' + provider);
    }
  }

  async *executeWorkflow(data: ExecuteWorkflowRequest): AsyncGenerator<ExecuteWorkflowStreamEvent> {
    assertValidation(combineValidations(
      validateRequired(data?.type, 'type'),
      validateRequired(data?.inputParams, 'inputParams'),
    ));
    const stream = await this.client.postStream('/workflow/execute', data);
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    var buffer = '';
    var eventIndex = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (var i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (line.startsWith('data: ')) {
            try {
              var event = JSON.parse(line.slice(6));
              if (isLoggerEnabled()) {
                console.log('[SDK SSE Event]', 'type=' + event.type, '#' + eventIndex, JSON.stringify(event));
              }
              eventIndex++;
              yield event;
            } catch {
              // skip unparseable lines
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
      if (isLoggerEnabled()) {
        console.log('[SDK SSE Done]', 'total_events=' + eventIndex);
      }
    }
  }

  async getExecutionTask(taskId: string): Promise<ApiResponse<WorkflowExecutionLog>> {
    assertValidation(combineValidations(validateRequired(taskId, 'taskId')));
    try {
      return await this.client.get('/workflow/executions/' + taskId);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/executions/' + taskId);
    }
  }

  async listExecutions(params?: ExecutionQueryParams): Promise<ApiResponse<PaginatedData<WorkflowExecutionLog>>> {
    if (params) {
      var validations = [];
      if (params.page !== undefined) validations.push(validatePositiveInteger(params.page, 'page'));
      if (params.pageSize !== undefined) validations.push(validateIntegerRange(params.pageSize, 'pageSize', 1, 100));
      assertValidation(combineValidations.apply(null, validations));
    }
    try {
      return await this.client.get('/workflow/executions', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/workflow/executions');
    }
  }
}
