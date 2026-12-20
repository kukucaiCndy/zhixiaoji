export interface WorkflowProvider {
  id: string;
  name: string;
  description: string | null;
  endpointUrl: string;
  authType: 'api_key' | 'oauth2' | 'bearer_token' | 'custom';
  authConfig: Record<string, any> | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowModelConfig {
  id: string;
  name: string;
  llmProvider: string;
  baseUrl: string | null;
  model: string;
  apiKey: string;
  inputMaxTokens: number | null;
  outputMaxTokens: number | null;
  thinkingLevel: '' | 'low' | 'medium' | 'high' | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface LLMNodeConfig {
  nodeIndex: number;
  nodeName: string;
  modelConfigId: string;
  systemPrompt?: string;
  userPrompt?: string;
  modelConfig?: WorkflowModelConfig;
}

export type WorkflowType = 'chapter_generation' | 'section_content_generation' | 'image_generation' | 'video_generation' | 'questions_generation';

export type ProviderType = 'coze' | 'private';

export interface WorkflowConfig {
  id: string;
  providerType: ProviderType;
  providerId: string | null;
  provider: WorkflowProvider | null;
  type: WorkflowType;
  name: string;
  outputMode: 'streaming' | 'non_streaming';
  remoteWorkflowId: string | null;
  nodeCount: number;
  nodesConfig: LLMNodeConfig[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

export type WorkflowTaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface WorkflowExecutionLog {
  id: string;
  configId: string;
  taskId: string;
  inputParams: Record<string, any>;
  status: WorkflowTaskStatus;
  outputData: string | null;
  errorMessage: string | null;
  executionTimeMs: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderQueryParams {
  page?: number;
  pageSize?: number;
  status?: string;
  keyword?: string;
}

export interface ConfigQueryParams {
  page?: number;
  pageSize?: number;
  providerId?: string;
  type?: WorkflowType;
  status?: string;
  keyword?: string;
}

export interface ModelConfigQueryParams {
  page?: number;
  pageSize?: number;
  llmProvider?: string;
  status?: string;
  keyword?: string;
}

export interface ExecutionQueryParams {
  page?: number;
  pageSize?: number;
  configId?: string;
  status?: string;
}

export interface CreateProviderRequest {
  name: string;
  description?: string;
  endpointUrl: string;
  authType: 'api_key' | 'oauth2' | 'bearer_token' | 'custom';
  authConfig?: Record<string, any>;
  status?: string;
}

export interface UpdateProviderRequest {
  name?: string;
  description?: string;
  endpointUrl?: string;
  authType?: 'api_key' | 'oauth2' | 'bearer_token' | 'custom';
  authConfig?: Record<string, any>;
  status?: string;
}

export interface CreateModelConfigRequest {
  name: string;
  llmProvider: string;
  baseUrl?: string;
  model: string;
  apiKey: string;
  inputMaxTokens?: number;
  outputMaxTokens?: number;
  thinkingLevel?: '' | 'low' | 'medium' | 'high';
  status?: string;
}

export interface UpdateModelConfigRequest {
  name?: string;
  llmProvider?: string;
  baseUrl?: string;
  model?: string;
  apiKey?: string;
  inputMaxTokens?: number;
  outputMaxTokens?: number;
  thinkingLevel?: '' | 'low' | 'medium' | 'high';
  status?: string;
}

export interface LLMNodeConfigRequest {
  nodeIndex: number;
  nodeName: string;
  modelConfigId: string;
  systemPrompt?: string;
  userPrompt?: string;
}

export interface CreateConfigRequest {
  providerType?: ProviderType;
  providerId?: string;
  type: WorkflowType;
  name: string;
  outputMode?: 'streaming' | 'non_streaming';
  remoteWorkflowId?: string;
  nodeCount: number;
  nodesConfig: LLMNodeConfigRequest[];
  status?: string;
}

export interface UpdateConfigRequest {
  providerType?: ProviderType;
  providerId?: string | null;
  type?: WorkflowType;
  name?: string;
  outputMode?: 'streaming' | 'non_streaming';
  remoteWorkflowId?: string;
  nodeCount?: number;
  nodesConfig?: LLMNodeConfigRequest[];
  status?: string;
}

export interface ExecuteWorkflowRequest {
  type: WorkflowType;
  inputParams: Record<string, any>;
}

export interface ExecuteWorkflowResponse {
  taskId: string;
}

export interface ExecuteWorkflowStreamEvent {
  type: 'started' | 'progress' | 'completed' | 'error';
  taskId?: string;
  attempt?: number;
  maxAttempts?: number;
  data?: any;
  error?: string;
  executionTimeMs?: number;
}
