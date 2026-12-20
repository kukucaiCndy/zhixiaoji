import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { InternalKeyGuard } from '@zhixiaoji/shared';
import { QuestionService } from '../services/question.service';
import {
  CreateQuestionDto,
  UpdateQuestionDto,
  QuestionQueryDto,
} from '../dto/question.dto';

@ApiTags('题目管理')
@UseGuards(InternalKeyGuard)
@ApiHeader({ name: 'x-internal-key', description: '内部服务密钥' })
@Controller('knowledge')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  // ==================== 题目 CRUD ====================

  @Get('questions')
  @ApiOperation({ summary: '题目列表（分页 + 筛选）' })
  async listQuestions(@Query() query: QuestionQueryDto) {
    const data = await this.questionService.findAll({
      page: query.page,
      pageSize: query.pageSize,
      subjectId: query.subjectId,
      chapterId: query.chapterId,
      lessonId: query.lessonId,
      type: query.type,
      difficulty: query.difficulty,
      keyword: query.keyword,
    });
    return { code: 0, data, message: 'ok' };
  }

  @Get('questions/:id')
  @ApiOperation({ summary: '题目详情' })
  async getQuestion(@Param('id') id: string) {
    const data = await this.questionService.findById(id);
    return { code: 0, data, message: 'ok' };
  }

  @Post('questions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建题目' })
  async createQuestion(@Body() dto: CreateQuestionDto) {
    const data = await this.questionService.create(dto);
    return { code: 0, data, message: 'ok' };
  }

  @Put('questions/:id')
  @ApiOperation({ summary: '更新题目' })
  async updateQuestion(@Param('id') id: string, @Body() dto: UpdateQuestionDto) {
    const data = await this.questionService.update(id, dto);
    return { code: 0, data, message: 'ok' };
  }

  @Delete('questions/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '删除题目' })
  async deleteQuestion(@Param('id') id: string) {
    await this.questionService.delete(id);
    return { code: 0, data: null, message: 'ok' };
  }
}
