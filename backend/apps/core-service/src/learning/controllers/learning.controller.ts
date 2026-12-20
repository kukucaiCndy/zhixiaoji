import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LearningService } from '../services/learning.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUserId } from '../../common/decorators/current-user.decorator';
import {
  MarkLearnedDto,
  StudyCalendarQueryDto,
  BookmarkQueryDto,
  LearningPathQueryDto,
} from '../dto/learning.dto';

@ApiTags('学习')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  // ===== 标记学习 =====

  @Post('lessons/:lessonId/learn')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '标记小结已学习' })
  async markLearned(
    @Param('lessonId') lessonId: string,
    @Body() dto: MarkLearnedDto,
    @CurrentUserId() userId: string,
  ) {
    await this.learningService.markLearned(userId, lessonId, dto.studyMinutes);
    return { code: 0, data: null, message: 'ok' };
  }

  // ===== 收藏 =====

  @Post('lessons/:lessonId/bookmark')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '收藏/取消收藏小结' })
  async toggleBookmark(
    @Param('lessonId') lessonId: string,
    @CurrentUserId() userId: string,
  ) {
    const result = await this.learningService.toggleBookmark(userId, lessonId);
    return { code: 0, data: result, message: 'ok' };
  }

  @Get('bookmarks')
  @ApiOperation({ summary: '我的收藏列表' })
  async listBookmarks(
    @Query() query: BookmarkQueryDto,
    @CurrentUserId() userId: string,
  ) {
    const data = await this.learningService.listBookmarks(
      userId,
      query.page || 1,
      query.pageSize || 20,
    );
    return { code: 0, data, message: 'ok' };
  }

  // ===== 学习进度 =====

  @Get('progress')
  @ApiOperation({ summary: '学习进度（按知识体系维度）' })
  async getProgress(
    @Query('subjectId') subjectId: string | undefined,
    @CurrentUserId() userId: string,
  ) {
    const data = await this.learningService.getProgress(userId, subjectId);
    return { code: 0, data, message: 'ok' };
  }

  // ===== 学习日历 =====

  @Get('calendar')
  @ApiOperation({ summary: '学习日历（按月查看）' })
  async getCalendar(
    @Query() query: StudyCalendarQueryDto,
    @CurrentUserId() userId: string,
  ) {
    const data = await this.learningService.getCalendar(userId, query.month);
    return { code: 0, data, message: 'ok' };
  }

  // ===== 学习统计 =====

  @Get('stats')
  @ApiOperation({ summary: '学习统计' })
  async getStats(@CurrentUserId() userId: string) {
    const data = await this.learningService.getStats(userId);
    return { code: 0, data, message: 'ok' };
  }

  // ===== 续学入口 =====

  @Get('continue')
  @ApiOperation({ summary: '最近学习续学入口' })
  async getContinueLearning(@CurrentUserId() userId: string) {
    const data = await this.learningService.getContinueLearning(userId);
    return { code: 0, data, message: 'ok' };
  }

  // ===== 学习路径 =====

  @Get('paths')
  @ApiOperation({ summary: '获取学习路径（快速/兴趣/补弱）' })
  async getLearningPath(
    @Query() query: LearningPathQueryDto,
    @CurrentUserId() userId: string,
  ) {
    const data = await this.learningService.getLearningPath(userId, query.pathType);
    return { code: 0, data, message: 'ok' };
  }
}
