import {
  Controller,
  All,
  Req,
  Res,
  Logger,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('知识体系')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('knowledge')
export class KnowledgeProxyController {
  private readonly logger = new Logger(KnowledgeProxyController.name);

  private readonly knowledgeServiceUrl: string;
  private readonly internalKey: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get('SERVER_HOST', 'localhost');
    const port = this.configService.get('KNOWLEDGE_SERVICE_PORT', '12303');
    this.knowledgeServiceUrl = `http://${host}:${port}`;
    this.internalKey = this.configService.get('INTERNAL_API_KEY', 'dev_internal_key_2024');
  }

  @All(':rest(.*)')
  @ApiOperation({ summary: '知识体系代理（转发至 knowledge-service）' })
  async proxy(@Req() req: Request, @Res() res: Response) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Internal-Key,x-client-type');

    if (req.method.toUpperCase() === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    const path = req.originalUrl;
    const targetUrl = `${this.knowledgeServiceUrl}${path}`;

    this.logger.log(`${req.method} ${path} → ${targetUrl}`);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Internal-Key': this.internalKey,
      };

      const fetchOptions: RequestInit = { method: req.method, headers };

      if (req.method !== 'GET' && req.method !== 'HEAD' && req.body && Object.keys(req.body).length > 0) {
        fetchOptions.body = JSON.stringify(req.body);
      }

      const response = await fetch(targetUrl, fetchOptions);
      const data = await response.json();

      res.status(response.status).json(data);
    } catch (error: any) {
      this.logger.error(`代理失败 ${req.method} ${req.path}: ${error.message}`);
      res.status(502).json({
        code: 502,
        data: null,
        message: '知识管理服务暂不可用',
      });
    }
  }
}
