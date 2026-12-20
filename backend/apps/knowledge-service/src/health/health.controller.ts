import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('健康检查')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: '健康检查' })
  health() {
    return {
      code: 0,
      data: {
        status: 'ok',
        service: 'knowledge-service',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      },
      message: '服务正常运行',
    };
  }
}
