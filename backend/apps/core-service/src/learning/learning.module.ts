import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { CoreCommonModule } from '../common/common.module';
import { UserLearningStats } from './entities/user-learning-stats.entity';
import { StudyCalendar } from './entities/study-calendar.entity';
import { UserBookmark } from './entities/user-bookmark.entity';
import { UserProgress } from './entities/user-progress.entity';
import { UserChapterProgress } from './entities/user-chapter-progress.entity';
import { LearningPath } from './entities/learning-path.entity';
import { LearningService } from './services/learning.service';
import { KnowledgeLearningService } from './services/knowledge-learning.service';
import { KnowledgeClientService } from './services/knowledge-client.service';
import { LearningController } from './controllers/learning.controller';
import { KnowledgeLearningController } from './controllers/knowledge-learning.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserLearningStats, StudyCalendar, UserBookmark, UserProgress, UserChapterProgress, LearningPath]),
    ConfigModule,
    CoreCommonModule,
  ],
  controllers: [LearningController, KnowledgeLearningController],
  providers: [LearningService, KnowledgeLearningService, KnowledgeClientService],
  exports: [LearningService, KnowledgeLearningService],
})
export class LearningModule {}
