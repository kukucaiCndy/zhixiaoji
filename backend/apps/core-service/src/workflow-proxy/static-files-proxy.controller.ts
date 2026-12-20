import {
  Controller,
  Get,
  Req,
  Res,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { request as httpRequest } from 'http';

@Controller('html-pages')
export class StaticFilesProxyController {
  private readonly logger = new Logger(StaticFilesProxyController.name);
  private readonly knowledgeServiceUrl: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get('SERVER_HOST', 'localhost');
    const port = this.configService.get('KNOWLEDGE_SERVICE_PORT', '12303');
    this.knowledgeServiceUrl = `http://${host}:${port}`;
  }

  @Get(':rest(.*)')
  async proxy(@Req() req: Request, @Res() res: Response) {
    const targetUrl = `${this.knowledgeServiceUrl}${req.originalUrl.replace('/api/v1', '')}`;

    const url = new URL(targetUrl);
    const proxyReq = httpRequest({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'GET',
    }, (proxyRes) => {
      res.writeHead(proxyRes.statusCode!, proxyRes.headers);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      this.logger.error(`静态文件代理失败: ${err.message}`);
      if (!res.headersSent) {
        res.status(502).json({ code: 502, data: null, message: '知识管理服务暂不可用' });
      } else {
        res.end();
      }
    });

    res.on('close', () => {
      proxyReq.destroy();
    });

    proxyReq.end();
  }
}
