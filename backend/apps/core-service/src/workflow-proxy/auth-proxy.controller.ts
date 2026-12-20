import {
  Controller,
  All,
  Req,
  Res,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';

@ApiTags('认证授权')
@Controller('auth')
export class AuthProxyController {
  private readonly logger = new Logger(AuthProxyController.name);

  private readonly authServiceUrl: string;
  private readonly internalKey: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get('SERVER_HOST', 'localhost');
    const port = this.configService.get('AUTH_SERVICE_PORT', '12301');
    this.authServiceUrl = this.configService.get('AUTH_SERVICE_URL') || `http://${host}:${port}`;
    this.internalKey = this.configService.get('INTERNAL_API_KEY', 'dev_internal_key_2024');
  }

  @All(':rest(.*)')
  @ApiOperation({ summary: '认证授权代理（转发至 auth-service）' })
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
    const targetUrl = `${this.authServiceUrl}${path}`;

    this.logger.log(`${req.method} ${path} → ${targetUrl}`);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Internal-Key': this.internalKey,
      };

      // 透传客户端 Authorization（JWT Bearer token）
      const authHeader = req.headers['authorization'];
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }

      // 透传 x-client-type 头
      const clientType = req.headers['x-client-type'];
      if (clientType) {
        headers['X-Client-Type'] = clientType as string;
      }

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
        message: '认证服务暂不可用',
      });
    }
  }
}
