import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('study_calendar')
@Index(['userId', 'studyDate'], { unique: true })
export class StudyCalendar {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'date' })
  studyDate!: string;

  @Column({ type: 'integer', default: 0 })
  lessonsCompleted!: number;

  @Column({ type: 'integer', default: 0 })
  quizzesAnswered!: number;

  @Column({ type: 'integer', default: 0 })
  quizCorrect!: number;

  @Column({ type: 'integer', default: 0 })
  studyMinutes!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
