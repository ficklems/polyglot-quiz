import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Config } from './config';
import { loadContent, type ContentBundle } from './content/load-content';
import { QuestionPool } from './content/question-pool';
import { openDatabase } from './db/database';
import { PostgresLeaderboardStore } from './leaderboard-store/postgres-store';
import { SqliteLeaderboardStore } from './leaderboard-store/sqlite-store';
import { PostgresReportStore } from './report-store/postgres-store';
import { SqliteReportStore } from './report-store/sqlite-store';
import type { ReportStore } from './report-store/store';
import type { LeaderboardStore } from './leaderboard-store/store';
import { randomSeed as defaultRandomSeed } from './lib/random';
import { registerErrorHandler } from './plugins/error-handler';
import { catalogRoutes } from './routes/catalog';
import { healthRoutes } from './routes/health';
import { leaderboardRoutes } from './routes/leaderboard';
import { reportsRoutes } from './routes/reports';
import { roundsRoutes } from './routes/rounds';
import type { Clock } from './routes/rounds/service';
import { topicsRoutes } from './routes/topics';

export type BuildAppOptions = Pick<Config, 'dbPath' | 'corsOrigins' | 'logLevel' | 'databaseUrl'> &
  Partial<Pick<Config, 'reportsPerWindow'>> & {
    /** Questions and categories. Defaults to the repository's content/ folder. */
    content?: ContentBundle;
    /** Current time in ms. Tests inject a fake clock to check the time limit. */
    now?: Clock;
    /** Seed used when a round request doesn't send one. */
    randomSeed?: () => number;
  };

/**
 * Builds the app without listening on a port, so tests can call it with `app.inject()`.
 */
export async function buildApp(options: BuildAppOptions): Promise<FastifyInstance> {
  // The host (Render) sits behind a proxy: trust X-Forwarded-For so request.ip is the player's
  // address, which the reports limiter keys on.
  const app = Fastify({ logger: { level: options.logLevel }, trustProxy: true });

  const content = options.content ?? loadContent();
  app.log.info(
    { version: content.version, servable: content.report.servableByLanguage },
    'content loaded',
  );
  const db = openDatabase(options.dbPath, content);
  app.decorate('db', db);
  const pool = new QuestionPool(db, content);
  pool.warmUp();
  app.decorate('pool', pool);
  const leaderboard: LeaderboardStore = options.databaseUrl
    ? await PostgresLeaderboardStore.connect(options.databaseUrl)
    : new SqliteLeaderboardStore(db);
  app.decorate('leaderboard', leaderboard);
  app.log.info({ store: options.databaseUrl ? 'postgres' : 'sqlite' }, 'leaderboard store ready');
  const reports: ReportStore = options.databaseUrl
    ? await PostgresReportStore.connect(options.databaseUrl)
    : new SqliteReportStore(db);
  app.decorate('reports', reports);
  app.addHook('onClose', async () => {
    await reports.close();
    await leaderboard.close();
    db.close();
  });

  registerErrorHandler(app);
  await app.register(cors, { origin: options.corsOrigins });

  await app.register(
    async (api) => {
      await api.register(healthRoutes);
      await api.register(topicsRoutes);
      await api.register(catalogRoutes);
      const now = options.now ?? Date.now;
      await api.register(roundsRoutes, {
        now,
        randomSeed: options.randomSeed ?? defaultRandomSeed,
      });
      await api.register(leaderboardRoutes, { now });
      const questionIds = new Set(content.questions.map((q) => q.record.id));
      await api.register(reportsRoutes, {
        now,
        knownQuestion: (id) => questionIds.has(id),
        ...(options.reportsPerWindow ? { perWindow: options.reportsPerWindow } : {}),
      });
    },
    { prefix: '/api' },
  );

  return app;
}
