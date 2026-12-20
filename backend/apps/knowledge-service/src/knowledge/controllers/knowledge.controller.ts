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
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { InternalKeyGuard } from '@zhixiaoji/shared';
import { KnowledgeService } from '../services/knowledge.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryQueryDto,
  CreateSubjectDto,
  UpdateSubjectDto,
  SubjectQueryDto,
  CreateChapterDto,
  UpdateChapterDto,
  ChapterQueryDto,
  ReorderChaptersDto,
  CreateLessonDto,
  UpdateLessonDto,
  LessonQueryDto,
  SaveLessonHtmlDto,
  ReorderLessonsDto,
} from '../dto/knowledge.dto';

@ApiTags('知识管理')
@UseGuards(InternalKeyGuard)
@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  /** 从请求头获取客户端类型: miniprogram | admin（默认 admin） */
  private getClientType(clientType?: string): string {
    return clientType === 'miniprogram' ? 'miniprogram' : 'admin';
  }

  // ==================== 分类 (Category) ====================

  @Get('categories')
  @ApiOperation({ summary: '获取分类列表（小程序端自动过滤隐藏分类）' })
  @ApiHeader({ name: 'x-client-type', description: '客户端类型: miniprogram | admin', required: false })
  async listCategories(
    @Query() query: CategoryQueryDto,
    @Headers('x-client-type') clientType?: string,
  ) {
    const data = await this.knowledgeService.listCategories(this.getClientType(clientType), query.status);
    return { code: 0, data, message: 'ok' };
  }

  @Get('categories/:id')
  @ApiOperation({ summary: '获取分类详情（含类目列表，小程序端自动过滤）' })
  @ApiHeader({ name: 'x-client-type', description: '客户端类型: miniprogram | admin', required: false })
  async getCategory(
    @Param('id') id: string,
    @Headers('x-client-type') clientType?: string,
  ) {
    const data = await this.knowledgeService.getCategory(id, this.getClientType(clientType));
    return { code: 0, data, message: 'ok' };
  }

  @Post('categories')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建分类' })
  async createCategory(@Body() dto: CreateCategoryDto) {
    const data = await this.knowledgeService.createCategory(dto);
    return { code: 0, data, message: 'ok' };
  }

  @Put('categories/:id')
  @ApiOperation({ summary: '更新分类' })
  async updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    const data = await this.knowledgeService.updateCategory(id, dto);
    return { code: 0, data, message: 'ok' };
  }

  @Delete('categories/:id')
  @ApiOperation({ summary: '删除分类' })
  async deleteCategory(@Param('id') id: string) {
    await this.knowledgeService.deleteCategory(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('categories/:id/show')
  @ApiOperation({ summary: '展示分类' })
  async showCategory(@Param('id') id: string) {
    await this.knowledgeService.showCategory(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('categories/:id/hide')
  @ApiOperation({ summary: '隐藏分类' })
  async hideCategory(@Param('id') id: string) {
    await this.knowledgeService.hideCategory(id);
    return { code: 0, data: null, message: 'ok' };
  }

  // ==================== 类目 (Subject) ====================

  @Get('subjects')
  @ApiOperation({ summary: '获取类目列表（小程序端自动过滤下架类目）' })
  @ApiHeader({ name: 'x-client-type', description: '客户端类型: miniprogram | admin', required: false })
  async listSubjects(
    @Query() query: SubjectQueryDto,
    @Headers('x-client-type') clientType?: string,
  ) {
    const data = await this.knowledgeService.listSubjects(this.getClientType(clientType), query.categoryId, query.status);
    return { code: 0, data, message: 'ok' };
  }

  @Get('subjects/:id')
  @ApiOperation({ summary: '获取类目详情（含章节列表，小程序端自动过滤）' })
  @ApiHeader({ name: 'x-client-type', description: '客户端类型: miniprogram | admin', required: false })
  async getSubject(
    @Param('id') id: string,
    @Headers('x-client-type') clientType?: string,
  ) {
    const data = await this.knowledgeService.getSubject(id, this.getClientType(clientType));
    return { code: 0, data, message: 'ok' };
  }

  @Post('subjects')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建类目' })
  async createSubject(@Body() dto: CreateSubjectDto) {
    const data = await this.knowledgeService.createSubject(dto);
    return { code: 0, data, message: 'ok' };
  }

  @Put('subjects/:id')
  @ApiOperation({ summary: '更新类目' })
  async updateSubject(@Param('id') id: string, @Body() dto: UpdateSubjectDto) {
    const data = await this.knowledgeService.updateSubject(id, dto);
    return { code: 0, data, message: 'ok' };
  }

  @Delete('subjects/:id')
  @ApiOperation({ summary: '删除类目' })
  async deleteSubject(@Param('id') id: string) {
    await this.knowledgeService.deleteSubject(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('subjects/:id/publish')
  @ApiOperation({ summary: '上架类目' })
  async publishSubject(@Param('id') id: string) {
    await this.knowledgeService.publishSubject(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Patch('subjects/:id/unpublish')
  @ApiOperation({ summary: '下架类目' })
  async unpublishSubject(@Param('id') id: string) {
    await this.knowledgeService.unpublishSubject(id);
    return { code: 0, data: null, message: 'ok' };
  }

  // ==================== 章节 (Chapter) ====================

  @Get('chapters')
  @ApiOperation({ summary: '获取章节列表' })
  async listChapters(@Query() query: ChapterQueryDto) {
    const data = await this.knowledgeService.listChapters(query.subjectId);
    return { code: 0, data, message: 'ok' };
  }

  @Get('chapters/:id')
  @ApiOperation({ summary: '获取章节详情（含小结列表，小程序端自动过滤下架小结）' })
  @ApiHeader({ name: 'x-client-type', description: '客户端类型: miniprogram | admin', required: false })
  async getChapter(
    @Param('id') id: string,
    @Headers('x-client-type') clientType?: string,
  ) {
    const data = await this.knowledgeService.getChapter(id, this.getClientType(clientType));
    return { code: 0, data, message: 'ok' };
  }

  @Post('chapters')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建章节' })
  async createChapter(@Body() dto: CreateChapterDto) {
    const data = await this.knowledgeService.createChapter(dto);
    return { code: 0, data, message: 'ok' };
  }

  @Put('chapters/:id')
  @ApiOperation({ summary: '更新章节' })
  async updateChapter(@Param('id') id: string, @Body() dto: UpdateChapterDto) {
    const data = await this.knowledgeService.updateChapter(id, dto);
    return { code: 0, data, message: 'ok' };
  }

  @Delete('chapters/:id')
  @ApiOperation({ summary: '删除章节' })
  async deleteChapter(@Param('id') id: string) {
    await this.knowledgeService.deleteChapter(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Put('chapters/reorder')
  @ApiOperation({ summary: '章节排序' })
  async reorderChapters(@Body() dto: ReorderChaptersDto) {
    await this.knowledgeService.reorderChapters(dto);
    return { code: 0, data: null, message: 'ok' };
  }

  // ==================== 小结 (Lesson) ====================

  @Get('lessons')
  @ApiOperation({ summary: '获取小结列表（可见性由父级 Subject 状态控制）' })
  async listLessons(@Query() query: LessonQueryDto) {
    const data = await this.knowledgeService.listLessons(query.chapterId);
    return { code: 0, data, message: 'ok' };
  }

  @Get('lessons/:id')
  @ApiOperation({ summary: '获取小结详情（小程序端验证父 Subject 状态）' })
  @ApiHeader({ name: 'x-client-type', description: '客户端类型: miniprogram | admin', required: false })
  async getLesson(
    @Param('id') id: string,
    @Headers('x-client-type') clientType?: string,
  ) {
    const data = await this.knowledgeService.getLesson(id, this.getClientType(clientType));
    return { code: 0, data, message: 'ok' };
  }

  @Post('lessons')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建小结' })
  async createLesson(@Body() dto: CreateLessonDto) {
    const data = await this.knowledgeService.createLesson(dto);
    return { code: 0, data, message: 'ok' };
  }

  @Put('lessons/:id')
  @ApiOperation({ summary: '更新小结' })
  async updateLesson(@Param('id') id: string, @Body() dto: UpdateLessonDto) {
    const data = await this.knowledgeService.updateLesson(id, dto);
    return { code: 0, data, message: 'ok' };
  }

  @Delete('lessons/:id')
  @ApiOperation({ summary: '删除小结' })
  async deleteLesson(@Param('id') id: string) {
    await this.knowledgeService.deleteLesson(id);
    return { code: 0, data: null, message: 'ok' };
  }

  @Put('lessons/:id/html')
  @ApiOperation({ summary: '保存小结 HTML 内容' })
  async saveLessonHtml(@Param('id') id: string, @Body() dto: SaveLessonHtmlDto) {
    await this.knowledgeService.saveLessonHtml(id, dto.htmlContent);
    return { code: 0, data: null, message: 'ok' };
  }

  @Put('lessons/reorder')
  @ApiOperation({ summary: '小结排序' })
  async reorderLessons(@Body() dto: ReorderLessonsDto) {
    await this.knowledgeService.reorderLessons(dto);
    return { code: 0, data: null, message: 'ok' };
  }
}
