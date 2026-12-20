import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse<Response>();

    const method = request.method;
    const url = request.url;
    const body = request.body;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 500;
    let message = '服务器内部错误';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as any;

      // 处理 NestJS 默认验证错误格式
      if (typeof exceptionResponse === 'object') {
        // 如果是验证错误，提取第一条错误信息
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

      // 映射 HTTP 状态码到业务错误码
      code = this.mapStatusToCode(status, message);

      // 记录详细错误日志
      this.logger.error(
        `[HTTP ${status}] ${method} ${url} - 错误: ${message}, 请求体: ${JSON.stringify(body)}`
      );
    } else {
      // 记录未处理的异常
      this.logger.error(
        `[HTTP 500] ${method} ${url} - 未处理异常: ${exception instanceof Error ? exception.message : String(exception)}`
      );
    }

    response.status(status).json({
      code,
      data: null,
      message,
    });
  }

  private mapStatusToCode(status: number, message: string): number {
    const codeMap: Record<number, number> = {
      [HttpStatus.BAD_REQUEST]: 10004,      // 参数校验失败
      [HttpStatus.UNAUTHORIZED]: 10001,     // Token 无效或过期
      [HttpStatus.FORBIDDEN]: 10003,        // 权限不足
      [HttpStatus.NOT_FOUND]: 10010,        // 用户不存在
      [HttpStatus.CONFLICT]: 10002,         // 用户已存在
      [HttpStatus.UNPROCESSABLE_ENTITY]: 10004, // 参数校验失败
    };

    // 特殊处理：如果是 UUID 格式错误，返回参数校验失败
    if (message.includes('无效的用户 ID 格式')) {
      return 10004;
    }

    return codeMap[status] || status;
  }
}
