import {
  Controller,
  Post,
  UseInterceptors,
  UseGuards,
  UploadedFile,
  Body,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUserId } from '../common/decorators/current-user.decorator';

interface UploadedFileInfo {
  filename: string;
  size: number;
  mimetype: string;
  originalname: string;
  path: string;
}

const UploadTypeConfig = {
  avatar: {
    folder: 'avatars',
    allowedMimes: ['image/jpeg', 'image/png', 'image/gif'],
    maxSize: 5 * 1024 * 1024,
    description: '头像图片',
  },
  text: {
    folder: 'texts',
    allowedMimes: ['text/plain', 'application/json', 'text/markdown', 'text/csv'],
    maxSize: 10 * 1024 * 1024,
    description: '文本文件',
  },
  document: {
    folder: 'documents',
    allowedMimes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
    maxSize: 50 * 1024 * 1024,
    description: '文档文件',
  },
  image: {
    folder: 'images',
    allowedMimes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    maxSize: 10 * 1024 * 1024,
    description: '图片文件',
  },
  audio: {
    folder: 'audios',
    allowedMimes: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'],
    maxSize: 100 * 1024 * 1024,
    description: '音频文件',
  },
  video: {
    folder: 'videos',
    allowedMimes: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
    maxSize: 500 * 1024 * 1024,
    description: '视频文件',
  },
  other: {
    folder: 'others',
    allowedMimes: ['*/*'],
    maxSize: 100 * 1024 * 1024,
    description: '其他类型文件',
  },
};

type UploadType = keyof typeof UploadTypeConfig;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@ApiTags('文件上传')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('upload')
export class UploadController {
  private readonly logger = new Logger(UploadController.name);

  constructor(private readonly configService: ConfigService) {}

  @Post()
  @ApiOperation({ summary: '统一文件上传接口（按用户ID组织目录）' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '文件内容',
        },
        type: {
          type: 'string',
          description: '上传类型: avatar(头像), text(文本), document(文档), image(图片), audio(音频), video(视频), other(其他)',
          enum: ['avatar', 'text', 'document', 'image', 'audio', 'video', 'other'],
          default: 'other',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, callback) => {
          const tmpPath = path.join(process.cwd(), 'uploads', '_tmp');
          if (!fs.existsSync(tmpPath)) {
            fs.mkdirSync(tmpPath, { recursive: true });
          }
          callback(null, tmpPath);
        },
        filename: (req, file, callback) => {
          const uniqueSuffix = uuidv4();
          const ext = path.extname(file.originalname) || '.bin';
          callback(null, `${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        // 基础文件名安全检查
        if (file.originalname.includes('..') || file.originalname.includes('/') || file.originalname.includes('\\')) {
          return callback(new BadRequestException('文件名包含非法字符'), false);
        }
        callback(null, true);
      },
      limits: {
        fileSize: 500 * 1024 * 1024,
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: UploadedFileInfo,
    @CurrentUserId() userId: string,
    @Body('type') uploadType: UploadType = 'other',
  ) {
    this.logger.log(`[uploadFile] userId=${userId}, type=${uploadType}, size=${file?.size}`);

    if (!file) {
      throw new BadRequestException('没有上传文件');
    }

    // 防止路径遍历：userId 必须是合法 UUID（来自 JWT，已验证）
    if (!userId || !UUID_REGEX.test(userId)) {
      throw new BadRequestException('无效的用户 ID');
    }

    const config = UploadTypeConfig[uploadType] || UploadTypeConfig.other;
    const tmpFilePath = file.path;

    // 校验文件 MIME
    if (config.allowedMimes.length > 0 && !config.allowedMimes.includes('*/*') && !config.allowedMimes.includes(file.mimetype)) {
      this.safeUnlink(tmpFilePath);
      throw new BadRequestException(
        `文件类型不支持。类型 "${uploadType}" 只允许: ${config.allowedMimes.join(', ')}`,
      );
    }

    // 校验文件大小
    if (file.size > config.maxSize) {
      this.safeUnlink(tmpFilePath);
      throw new BadRequestException(
        `文件大小超过限制。类型 "${uploadType}" 最大允许 ${config.maxSize / 1024 / 1024}MB`,
      );
    }

    // 目标目录: uploads/{userId}/{type_folder}/
    const targetDir = path.join(process.cwd(), 'uploads', userId, config.folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    const targetPath = path.join(targetDir, file.filename);
    fs.renameSync(tmpFilePath, targetPath);

    const baseUrl = this.configService.get<string>('BASE_URL', 'http://localhost:12302');
    const relativePath = `/uploads/${userId}/${config.folder}/${file.filename}`;
    const fileUrl = `${baseUrl}${relativePath}`;

    this.logger.log(`[uploadFile] 文件已保存: ${fileUrl}`);

    const processResult = await this.processByType(uploadType, fileUrl, relativePath, targetDir, file, userId);

    return {
      code: 0,
      data: {
        url: fileUrl,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        type: uploadType,
        userId: userId,
        processed: processResult,
      },
      message: '上传成功',
    };
  }

  private safeUnlink(filePath: string) {
    try { fs.unlinkSync(filePath); } catch { /* ignore */ }
  }

  private async processByType(
    uploadType: UploadType,
    fileUrl: string,
    relativePath: string,
    targetDir: string,
    file: UploadedFileInfo,
    userId: string,
  ): Promise<any> {
    switch (uploadType) {
      case 'avatar':
        return this.processAvatar(fileUrl, userId, relativePath);
      case 'text':
        return this.processText(targetDir, file);
      case 'document':
        return this.processDocument(file);
      default:
        return { handled: false };
    }
  }

  private async processAvatar(fileUrl: string, userId: string, relativePath: string): Promise<any> {
    try {
      const authServiceUrl = this.configService.get<string>('AUTH_SERVICE_URL', 'http://localhost:12301');
      const internalKey = this.configService.get<string>('INTERNAL_API_KEY', 'dev_internal_key_2024');
      const response = await fetch(`${authServiceUrl}/api/v1/internal/users/${userId}/avatar`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': internalKey,
        },
        body: JSON.stringify({ avatarUrl: relativePath }),
      });

      if (response.ok) {
        this.logger.log(`[processAvatar] 已通知 auth-service 更新用户 ${userId} 的头像`);
        return { handled: true, service: 'auth-service', userId };
      } else {
        const errorText = await response.text();
        this.logger.error(`[processAvatar] 更新头像失败: ${errorText}`);
        return { handled: false, reason: '更新失败', error: errorText };
      }
    } catch (error: any) {
      this.logger.error(`[processAvatar] 调用 auth-service 失败: ${error.message}`);
      return { handled: false, reason: '调用失败', error: error.message };
    }
  }

  private async processText(targetDir: string, file: UploadedFileInfo): Promise<any> {
    try {
      const filePath = path.join(targetDir, file.filename);
      const content = fs.readFileSync(filePath, 'utf-8');
      const maxPreviewLength = 10000;
      const preview = content.length > maxPreviewLength
        ? content.substring(0, maxPreviewLength) + '...'
        : content;
      return { handled: true, preview, length: content.length };
    } catch (error: any) {
      this.logger.error(`[processText] 读取文件失败: ${error.message}`);
      return { handled: false, reason: '读取失败' };
    }
  }

  private async processDocument(file: UploadedFileInfo): Promise<any> {
    return { handled: true, documentType: file.mimetype };
  }
}
