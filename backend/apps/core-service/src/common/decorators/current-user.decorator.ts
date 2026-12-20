import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * 从 JWT payload 中提取当前用户 ID
 */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.userId ?? request.user?.sub;
  },
);
