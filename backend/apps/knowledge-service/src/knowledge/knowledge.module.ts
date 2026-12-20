import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { InternalKeyGuard } from '@zhixiaoji/shared';
import { Category } from './entities/category.entity';
import { Subject } from './entities/subject.entity';
import { Chapter } from './entities/chapter.entity';
import { Lesson } from './entities/lesson.entity';
import { Question } from './entities/question.entity';
import { KnowledgeService } from './services/knowledge.service';
import { HtmlStorageService } from './services/html-storage.service';
import { KnowledgeController } from './controllers/knowledge.controller';
import { QuestionController } from './controllers/question.controller';
import { QuestionService } from './services/question.service';
import { StorageService } from './storage/storage.service';
import { LocalStorageProvider } from './storage/local-storage.provider';
import { CloudStorageProvider } from './storage/cloud-storage.provider';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Subject, Chapter, Lesson, Question]),
    ConfigModule,
  ],
  controllers: [KnowledgeController, QuestionController],
  providers: [
    KnowledgeService,
    QuestionService,
    HtmlStorageService,
    StorageService,
    LocalStorageProvider,
    CloudStorageProvider,
    InternalKeyGuard,
  ],
  exports: [KnowledgeService, TypeOrmModule],
})
export class KnowledgeModule {}
