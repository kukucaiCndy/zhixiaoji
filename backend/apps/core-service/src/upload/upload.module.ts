import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { ServeStaticModule } from '@nestjs/serve-static';
import { CoreCommonModule } from '../common/common.module';
import { join } from 'path';

@Module({
  imports: [
    CoreCommonModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
  ],
  controllers: [UploadController],
})
export class UploadModule {}
