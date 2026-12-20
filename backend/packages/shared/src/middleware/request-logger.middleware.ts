import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, ip } = req;
    const startTime = Date.now();

    this.logger.log(`${method} ${originalUrl} (来自: ${ip})`);

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;
      if (statusCode >= 400) {
        this.logger.error(`${method} ${originalUrl} → HTTP ${statusCode} (${duration}ms)`);
      } else {
        this.logger.log(`${method} ${originalUrl} → HTTP ${statusCode} (${duration}ms)`);
      }
    });

    next();
  }
}

/**
 * 创建 Express 级别的请求日志中间件
 * 用于 app.use() 注册，无需 DI
 */
export function createRequestLogger(serviceName: string) {
  const logger = new Logger(serviceName);
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    logger.log(`← ${req.method} ${req.originalUrl} (from: ${req.ip})`);

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;
      const level = statusCode >= 400 ? '✗' : '→';
      logger.log(`${level} ${req.method} ${req.originalUrl} HTTP ${statusCode} (${duration}ms)`);
    });

    next();
  };
}

/**
 * 从环境变量解析允许的 CORS 来源
 */
export function parseCorsOrigins(envValue?: string): string[] | boolean {
  if (!envValue || envValue === '*') return true;
  return envValue.split(',').map((s) => s.trim()).filter(Boolean);
}
