import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * 可配置的全局异常过滤器
 * @param servicePrefix 服务错误码前缀 (auth=10, knowledge=20, core=30)
 *
 * 错误码规则: {prefix}{subcode}
 *   1 = 认证失败 (401)
 *   2 = 冲突 (409)
 *   3 = 权限不足 (403)
 *   4 = 参数校验失败 (400/422)
 *   10 = 资源不存在 (404)
 *   500 = 服务器内部错误 (500)
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly servicePrefix: number = 10) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse<Response>();

    const method = request.method;
    const url = request.url;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = this.computeCode(500);
    let message = '服务器内部错误';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as any;

      if (typeof exceptionResponse === 'object') {
        if (exceptionResponse.message && Array.isArray(exceptionResponse.message)) {
          message = exceptionResponse.message[0];
        } else if (exceptionResponse.message) {
          message = exceptionResponse.message;
        } else {
          message = exceptionResponse.error || '请求错误';
        }
      } else {
        message = exceptionResponse;
      }

      code = this.mapStatusToCode(status);

      // 记录错误日志（脱敏：不记录请求体）
      this.logger.error(
        `[HTTP ${status}] ${method} ${url} - ${message}`,
      );
    } else {
      this.logger.error(
        `[HTTP 500] ${method} ${url} - ${exception instanceof Error ? exception.message : String(exception)}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(status).json({
      code,
      data: null,
      message,
    });
  }

  private computeCode(subcode: number): number {
    return this.servicePrefix * 1000 + subcode;
  }

  private mapStatusToCode(status: number): number {
    const subcodeMap: Record<number, number> = {
      [HttpStatus.BAD_REQUEST]: 4,
      [HttpStatus.UNAUTHORIZED]: 1,
      [HttpStatus.FORBIDDEN]: 3,
      [HttpStatus.NOT_FOUND]: 10,
      [HttpStatus.CONFLICT]: 2,
      [HttpStatus.UNPROCESSABLE_ENTITY]: 4,
    };
    return this.computeCode(subcodeMap[status] ?? status);
  }
}
