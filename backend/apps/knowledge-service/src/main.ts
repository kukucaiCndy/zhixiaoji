import { NestFactory } from '@nestjs/core';
import { ValidationPipe, RequestMethod } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { GlobalExceptionFilter, createRequestLogger, parseCorsOrigins, SERVICE_ERROR_PREFIX } from '@zhixiaoji/shared';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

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

  app.useGlobalFilters(new GlobalExceptionFilter(SERVICE_ERROR_PREFIX.KNOWLEDGE));

  app.use(createRequestLogger('KnowledgeService'));

  app.enableCors({
    origin: parseCorsOrigins(process.env.CORS_ORIGINS),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Internal-Key', 'x-client-type'],
  });

  const config = new DocumentBuilder()
    .setTitle('知晓记 - Knowledge Service')
    .setDescription('知识管理服务 API')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.KNOWLEDGE_SERVICE_PORT || 12303;
  await app.listen(port);
  console.log(`Knowledge Service is running on http://localhost:${port}`);
}

bootstrap();
