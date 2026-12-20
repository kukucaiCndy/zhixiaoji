import { Controller, Get, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUserId } from '../../common/decorators/current-user.decorator';
import { KnowledgeLearningService } from '../services/knowledge-learning.service';

@ApiTags('知识学习')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('knowledge')
export class KnowledgeLearningController {
  constructor(private readonly klService: KnowledgeLearningService) {}

  @Get('stats')
  @ApiOperation({ summary: '学习统计（首页顶部数据）' })
  async getStudyStats(@CurrentUserId() userId: string) {
    const data = await this.klService.getStudyStats(userId);
    return { code: 0, data, message: 'ok' };
  }

  @Get('progress')
  @ApiOperation({ summary: '学习进度（按分类维度）' })
  async getStudyProgress(@CurrentUserId() userId: string) {
    const data = await this.klService.getStudyProgress(userId);
    return { code: 0, data, message: 'ok' };
  }

  @Get('recommendations')
  @ApiOperation({ summary: '推荐内容（首页继续学习区域）' })
  async getRecommendations(@CurrentUserId() userId: string) {
    const data = await this.klService.getRecommendations(userId);
    return { code: 0, data, message: 'ok' };
  }

  @Get('wrong-questions')
  @ApiOperation({ summary: '错题列表' })
  async getWrongQuestions(
    @Query('status') status: string | undefined,
    @Query('category') category: string | undefined,
    @CurrentUserId() userId: string,
  ) {
    // 错题本功能待 Phase 3.7 实现，当前返回空列表
    return { code: 0, data: [], message: 'ok' };
  }
}
