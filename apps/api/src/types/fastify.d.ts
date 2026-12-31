import type { QuestionPool } from '../content/question-pool';
import type { Database } from '../db/database';
import type { ReportStore } from '../report-store/store';
import type { LeaderboardStore } from '../leaderboard-store/store';

declare module 'fastify' {
  interface FastifyInstance {
    db: Database;
    pool: QuestionPool;
    leaderboard: LeaderboardStore;
    reports: ReportStore;
  }
}
