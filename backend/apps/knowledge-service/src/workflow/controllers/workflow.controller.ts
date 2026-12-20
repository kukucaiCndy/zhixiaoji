import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';
import { Response } from 'express';
import { InternalKeyGuard } from '@zhixiaoji/shared';
import { WorkflowService } from '../services/workflow.service';
import { UpdateStatusDto } from '../dto/workflow-status.dto';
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
  ExecuteWorkflowByTypeDto,
  ExecutionQueryDto,
} from '../dto/workflow.dto';

@ApiTags('工作流管理')
@UseGuards(InternalKeyGuard)
@ApiHeader({ name: 'x-internal-key', description: '内部服务密钥' })
@Controller('workflow')
export class WorkflowController {
  private readonly logger = new Logger(WorkflowController.name);

  constructor(private readonly workflowService: WorkflowService) {}

  // ==============================
  // Provider 接口
  // ==============================

  @Get('providers/count')
  @ApiOperation({ summary: '获取供应商数量' })
  async getProviderCount() {
    const count = await this.workflowService.getProviderCount();
    return { code: 0, data: { count }, message: 'ok' };
  }

  @Get('providers')
  @ApiOperation({ summary: '获取供应商列表' })
  async listProviders(@Query() query: ProviderQueryDto) {
    const result = await this.workflowService.listProviders(query);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('providers/:id')
  @ApiOperation({ summary: '获取供应商详情' })
  async getProviderById(@Param('id') id: string) {
    const result = await this.workflowService.getProviderById(id);
    return { code: 0, data: result, message: 'ok' };
  }

  @Post('providers')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建供应商' })
  async createProvider(@Body() dto: CreateProviderDto) {
    const result = await this.workflowService.createProvider(dto);
    return { code: 0, data: result, message: 'ok' };
  }

  @Put('providers/:id')
  @ApiOperation({ summary: '更新供应商' })
  async updateProvider(@Param('id') id: string, @Body() dto: UpdateProviderDto) {
    const result = await this.workflowService.updateProvider(id, dto);
    return { code: 0, data: result, message: 'ok' };
  }

  @Delete('providers/:id')
  @ApiOperation({ summary: '删除供应商' })
  async deleteProvider(@Param('id') id: string) {
    await this.workflowService.deleteProvider(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('providers/:id/status')
  @ApiOperation({ summary: '更新供应商状态' })
  async updateProviderStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    const result = await this.workflowService.updateProviderStatus(id, dto.status);
    return { code: 0, data: result, message: 'ok' };
  }

  // ==============================
  // Config 接口
  // ==============================

  @Get('configs/count')
  @ApiOperation({ summary: '获取工作流配置数量' })
  async getConfigCount() {
    const count = await this.workflowService.getConfigCount();
    return { code: 0, data: { count }, message: 'ok' };
  }

  @Get('configs')
  @ApiOperation({ summary: '获取工作流配置列表' })
  async listConfigs(@Query() query: ConfigQueryDto) {
    const result = await this.workflowService.listConfigs(query);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('configs/:id')
  @ApiOperation({ summary: '获取工作流配置详情' })
  async getConfigById(@Param('id') id: string) {
    const result = await this.workflowService.getConfigById(id);
    return { code: 0, data: result, message: 'ok' };
  }

  @Post('configs')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建工作流配置' })
  async createConfig(@Body() dto: CreateConfigDto) {
    const result = await this.workflowService.createConfig(dto);
    return { code: 0, data: result, message: 'ok' };
  }

  @Put('configs/:id')
  @ApiOperation({ summary: '更新工作流配置' })
  async updateConfig(@Param('id') id: string, @Body() dto: UpdateConfigDto) {
    const result = await this.workflowService.updateConfig(id, dto);
    return { code: 0, data: result, message: 'ok' };
  }

  @Delete('configs/:id')
  @ApiOperation({ summary: '删除工作流配置' })
  async deleteConfig(@Param('id') id: string) {
    await this.workflowService.deleteConfig(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('configs/:id/status')
  @ApiOperation({ summary: '更新工作流配置状态（启用时自动禁用同类型其他配置）' })
  async updateConfigStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    const result = await this.workflowService.updateConfigStatus(id, dto.status);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('configs/by-type/:type')
  @ApiOperation({ summary: '按类型获取工作流配置' })
  async getConfigsByType(@Param('type') type: string) {
    const result = await this.workflowService.getConfigsByType(type);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('providers/:id/configs')
  @ApiOperation({ summary: '获取供应商下的工作流配置' })
  async getConfigsByProviderId(@Param('id') id: string) {
    const result = await this.workflowService.getConfigsByProviderId(id);
    return { code: 0, data: result, message: 'ok' };
  }

  // ==============================
  // ModelConfig 接口
  // ==============================

  @Get('models')
  @ApiOperation({ summary: '按供应商查询模型列表' })
  async getModels(@Query('provider') provider: string) {
    const result = await this.workflowService.getModelsByProvider(provider);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('model-configs')
  @ApiOperation({ summary: '获取大模型配置列表' })
  async listModelConfigs(@Query() query: ModelConfigQueryDto) {
    const result = await this.workflowService.listModelConfigs(query);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('model-configs/:id')
  @ApiOperation({ summary: '获取大模型配置详情' })
  async getModelConfigById(@Param('id') id: string) {
    const result = await this.workflowService.getModelConfigById(id);
    return { code: 0, data: result, message: 'ok' };
  }

  @Post('model-configs')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建大模型配置' })
  async createModelConfig(@Body() dto: CreateModelConfigDto) {
    const result = await this.workflowService.createModelConfig(dto);
    return { code: 0, data: result, message: 'ok' };
  }

  @Put('model-configs/:id')
  @ApiOperation({ summary: '更新大模型配置' })
  async updateModelConfig(@Param('id') id: string, @Body() dto: UpdateModelConfigDto) {
    const result = await this.workflowService.updateModelConfig(id, dto);
    return { code: 0, data: result, message: 'ok' };
  }

  @Delete('model-configs/:id')
  @ApiOperation({ summary: '删除大模型配置' })
  async deleteModelConfig(@Param('id') id: string) {
    await this.workflowService.deleteModelConfig(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('model-configs/:id/status')
  @ApiOperation({ summary: '更新大模型配置状态' })
  async updateModelConfigStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    const result = await this.workflowService.updateModelConfigStatus(id, dto.status);
    return { code: 0, data: result, message: 'ok' };
  }

  // ==============================
  // 工作流执行接口（仅内部）
  // ==============================

  @Post('execute')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '按类型执行工作流（SSE 流式输出）' })
  async executeWorkflowByType(
    @Body() dto: ExecuteWorkflowByTypeDto,
    @Res() res: Response,
  ) {
    res.status(HttpStatus.OK);
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let taskId: string | null = null;

    try {
      await this.workflowService.executeWorkflowByTypeStream(
        dto.type,
        dto.inputParams,
        (event) => {
          if (event.type === 'started') {
            taskId = event.taskId!;
          }
          try {
            res.write(`event: ${event.type}\n`);
            res.write(`data: ${JSON.stringify(event)}\n\n`);
          } catch {
            // 客户端断开，忽略写入错误
          }
        },
      );
    } catch (error: any) {
      this.logger.error(`工作流执行异常: ${error.message}`, error.stack);
      try {
        res.write(`event: error\n`);
        res.write(`data: ${JSON.stringify({ type: 'error', taskId: taskId!, error: error.message || '工作流执行失败' })}\n\n`);
      } catch {
        // 客户端断开
      }
    }

    res.end();
  }

  @Get('executions/:taskId')
  @ApiOperation({ summary: '查询执行任务状态' })
  async getExecutionTask(@Param('taskId') taskId: string) {
    const result = await this.workflowService.getExecutionTask(taskId);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('executions')
  @ApiOperation({ summary: '执行历史列表' })
  async listExecutionLogs(@Query() query: ExecutionQueryDto) {
    const result = await this.workflowService.listExecutionLogs(query);
    return { code: 0, data: result, message: 'ok' };
  }
}
