import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEnum,
  IsArray,
  ValidateNested,
  IsObject,
  Min,
  Max,
  MinLength,
  MaxLength,
  ArrayMinSize,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WorkflowType } from '../entities/workflow-config.entity';
import { OutputMode } from '../entities/workflow-config.entity';
import { ProviderType } from '../entities/workflow-config.entity';
import { ThinkingLevel } from '../entities/workflow-config.entity';
import { AuthType } from '../entities/workflow-provider.entity';

export class ExecuteWorkflowByTypeDto {
  @ApiProperty({ description: '工作流类型', enum: WorkflowType })
  @IsEnum(WorkflowType)
  type!: WorkflowType;

  @ApiProperty({ description: '工作流输入参数' })
  @IsObject()
  inputParams!: Record<string, any>;
}

export class ExecutionQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;

  @ApiPropertyOptional({ description: '配置 ID 筛选' })
  @IsOptional()
  @IsString()
  configId?: string;

  @ApiPropertyOptional({ description: '状态筛选' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class LLMNodeConfigDto {
  @ApiProperty({ description: '节点索引' })
  @IsInt()
  @Min(0)
  nodeIndex!: number;

  @ApiPropertyOptional({ description: '节点名称（Coze 类型可为空）' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  nodeName?: string;

  @ApiPropertyOptional({ description: '大模型配置ID（Coze 类型可为空）' })
  @IsOptional()
  @IsString()
  modelConfigId?: string;

  @ApiPropertyOptional({ description: '系统提示词' })
  @IsOptional()
  @IsString()
  systemPrompt?: string;

  @ApiPropertyOptional({ description: '用户提示词' })
  @IsOptional()
  @IsString()
  userPrompt?: string;
}

export class CreateProviderDto {
  @ApiProperty({ description: '供应商名称', example: 'Coze平台' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(128)
  name!: string;

  @ApiPropertyOptional({ description: '供应商描述' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  description?: string;

  @ApiProperty({ description: '工作流访问URL', example: 'https://api.coze.cn/v1/workflow/run' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  endpointUrl!: string;

  @ApiProperty({ description: '鉴权方式', enum: AuthType, example: 'api_key' })
  @IsEnum(AuthType)
  authType!: AuthType;

  @ApiPropertyOptional({ description: '鉴权配置（JSON对象）' })
  @IsOptional()
  @IsObject()
  authConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: '状态', example: 'active' })
  @IsOptional()
  @IsString()
  @IsEnum(['active', 'inactive'])
  status?: string;
}

export class UpdateProviderDto {
  @ApiPropertyOptional({ description: '供应商名称' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  name?: string;

  @ApiPropertyOptional({ description: '供应商描述' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  description?: string;

  @ApiPropertyOptional({ description: '工作流访问URL' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  endpointUrl?: string;

  @ApiPropertyOptional({ description: '鉴权方式' })
  @IsOptional()
  @IsEnum(AuthType)
  authType?: AuthType;

  @ApiPropertyOptional({ description: '鉴权配置' })
  @IsOptional()
  @IsObject()
  authConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  @IsEnum(['active', 'inactive'])
  status?: string;
}

export class ProviderQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;

  @ApiPropertyOptional({ description: '状态筛选' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '关键字搜索' })
  @IsOptional()
  @IsString()
  keyword?: string;
}

export class CreateConfigDto {
  @ApiPropertyOptional({ description: '供应商类型', enum: ProviderType, default: 'coze' })
  @IsOptional()
  @IsEnum(ProviderType)
  providerType?: ProviderType;

  @ApiPropertyOptional({ description: '所属供应商ID（私有类型必填，coze 类型可选）' })
  @IsOptional()
  @IsString()
  providerId?: string;

  @ApiProperty({ description: '工作流类型', enum: WorkflowType })
  @IsEnum(WorkflowType)
  type!: WorkflowType;

  @ApiProperty({ description: '工作流名称', example: '大纲生成-标准模板' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(128)
  name!: string;

  @ApiPropertyOptional({ description: '输出模式', enum: OutputMode, default: 'non_streaming' })
  @IsOptional()
  @IsEnum(OutputMode)
  outputMode?: OutputMode;

  @ApiPropertyOptional({ description: '远程平台工作流ID', example: '7383000000000000000' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  remoteWorkflowId?: string;

  @ApiProperty({ description: '节点数量', example: 3 })
  @IsInt()
  @Min(1)
  @Max(50)
  nodeCount!: number;

  @ApiProperty({ description: '节点配置列表' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LLMNodeConfigDto)
  @ArrayMinSize(1)
  nodesConfig!: LLMNodeConfigDto[];

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  @IsEnum(['active', 'inactive'])
  status?: string;
}

export class UpdateConfigDto {
  @ApiPropertyOptional({ description: '供应商类型', enum: ProviderType })
  @IsOptional()
  @IsEnum(ProviderType)
  providerType?: ProviderType;

  @ApiPropertyOptional({ description: '所属供应商ID' })
  @IsOptional()
  @IsString()
  providerId?: string;

  @ApiPropertyOptional({ description: '工作流类型' })
  @IsOptional()
  @IsEnum(WorkflowType)
  type?: WorkflowType;

  @ApiPropertyOptional({ description: '工作流名称' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  name?: string;

  @ApiPropertyOptional({ description: '输出模式', enum: OutputMode })
  @IsOptional()
  @IsEnum(OutputMode)
  outputMode?: OutputMode;

  @ApiPropertyOptional({ description: '远程平台工作流ID' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  remoteWorkflowId?: string;

  @ApiPropertyOptional({ description: '节点数量' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  nodeCount?: number;

  @ApiPropertyOptional({ description: '节点配置列表' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LLMNodeConfigDto)
  nodesConfig?: LLMNodeConfigDto[];

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  @IsEnum(['active', 'inactive'])
  status?: string;
}

export class ConfigQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;

  @ApiPropertyOptional({ description: '供应商ID筛选' })
  @IsOptional()
  @IsString()
  providerId?: string;

  @ApiPropertyOptional({ description: '工作流类型筛选' })
  @IsOptional()
  @IsEnum(WorkflowType)
  type?: WorkflowType;

  @ApiPropertyOptional({ description: '状态筛选' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '关键字搜索' })
  @IsOptional()
  @IsString()
  keyword?: string;
}

export class CreateModelConfigDto {
  @ApiProperty({ description: '配置名称', example: 'GPT-4标准配置' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(128)
  name!: string;

  @ApiProperty({ description: '大模型提供商', example: 'openai' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  llmProvider!: string;

  @ApiProperty({ description: '模型型号', example: 'gpt-4' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  model!: string;

  @ApiPropertyOptional({ description: 'BASE URL', example: 'https://api.openai.com/v1' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  baseUrl?: string;

  @ApiProperty({ description: 'API Key' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  apiKey!: string;

  @ApiPropertyOptional({ description: '输入最大 token 数' })
  @IsOptional()
  @IsInt()
  @Min(1)
  inputMaxTokens?: number;

  @ApiPropertyOptional({ description: '输出最大 token 数' })
  @IsOptional()
  @IsInt()
  @Min(1)
  outputMaxTokens?: number;

  @ApiPropertyOptional({ description: '思考程度', enum: ThinkingLevel })
  @IsOptional()
  @IsEnum(ThinkingLevel)
  thinkingLevel?: ThinkingLevel;

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  @IsEnum(['active', 'inactive'])
  status?: string;
}

export class UpdateModelConfigDto {
  @ApiPropertyOptional({ description: '配置名称' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  name?: string;

  @ApiPropertyOptional({ description: '大模型提供商' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  llmProvider?: string;

  @ApiPropertyOptional({ description: '模型型号' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  model?: string;

  @ApiPropertyOptional({ description: 'BASE URL' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  baseUrl?: string;

  @ApiPropertyOptional({ description: 'API Key' })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  apiKey?: string;

  @ApiPropertyOptional({ description: '输入最大 token 数' })
  @IsOptional()
  @IsInt()
  @Min(1)
  inputMaxTokens?: number;

  @ApiPropertyOptional({ description: '输出最大 token 数' })
  @IsOptional()
  @IsInt()
  @Min(1)
  outputMaxTokens?: number;

  @ApiPropertyOptional({ description: '思考程度', enum: ThinkingLevel })
  @IsOptional()
  @IsEnum(ThinkingLevel)
  thinkingLevel?: ThinkingLevel;

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  @IsEnum(['active', 'inactive'])
  status?: string;
}

export class ModelConfigQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;

  @ApiPropertyOptional({ description: '大模型提供商筛选' })
  @IsOptional()
  @IsString()
  llmProvider?: string;

  @ApiPropertyOptional({ description: '状态筛选' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '关键字搜索' })
  @IsOptional()
  @IsString()
  keyword?: string;
}
