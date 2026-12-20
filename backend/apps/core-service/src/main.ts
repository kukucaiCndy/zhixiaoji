import { NestFactory } from '@nestjs/core';
import { ValidationPipe, RequestMethod } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { GlobalExceptionFilter, createRequestLogger, parseCorsOrigins, SERVICE_ERROR_PREFIX } from '@zhixiaoji/shared';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: parseCorsOrigins(process.env.CORS_ORIGINS),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Internal-Key', 'x-client-type'],
  });

  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: 'html-pages/(.*)', method: RequestMethod.GET }],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter(SERVICE_ERROR_PREFIX.CORE));

  app.use(createRequestLogger('CoreService'));

  const config = new DocumentBuilder()
    .setTitle('知晓记 - Core Service')
    .setDescription('核心业务服务 API')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.CORE_SERVICE_PORT || 12302;
  await app.listen(port);
  console.log(`Core Service is running on http://localhost:${port}`);
}

bootstrap();
