import type { FastifyInstance } from 'fastify';
import pg from 'pg';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database';
import { RateLimiter } from '../src/lib/rate-limit';
import { PostgresReportStore } from '../src/report-store/postgres-store';
import { SqliteReportStore } from '../src/report-store/sqlite-store';
import type { NewReport, ReportStore } from '../src/report-store/store';
import { REPORTS_PER_WINDOW } from '../src/routes/reports';
import { buildTestApp, FakeClock, FIXTURE, startRound } from './helpers';

const QUESTION = FIXTURE.questions[0]!.record.id;

describe('POST /api/reports', () => {
  let app: FastifyInstance;
  let clock: FakeClock;
  beforeEach(async () => {
    clock = new FakeClock();
    app = await buildTestApp(clock);
  });
  afterEach(async () => {
    await app.close();
  });

  const report = (payload: Record<string, unknown>, ip = '203.0.113.7') =>
    app.inject({
      method: 'POST',
      url: '/api/reports',
      payload,
      headers: { 'x-forwarded-for': ip },
    });

  it('saves a report about a question and answers 201 with its id', async () => {
    const round = await startRound(app);

    const res = await report({
      questionId: round.questions[0]!.id,
      roundId: round.roundId,
      lang: 'uk',
      reason: 'translation',
      comment: '  Ім’я співака має бути кирилицею  ',
    });

    expect(res.statusCode).toBe(201);
    const { id } = res.json<{ id: number }>();
    expect(await app.reports.list(10)).toEqual([
      {
        id,
        questionId: round.questions[0]!.id,
        lang: 'uk',
        reason: 'translation',
        comment: 'Ім’я співака має бути кирилицею',
        roundId: round.roundId,
        createdAt: clock.current,
      },
    ]);
  });

  it('takes a report without a comment or a round', async () => {
    const res = await report({ questionId: QUESTION, lang: 'en', reason: 'wrong_answer' });

    expect(res.statusCode).toBe(201);
    expect((await app.reports.list(1))[0]).toMatchObject({ comment: null, roundId: null });
  });

  it.each([
    ['an unknown reason', { reason: 'boring' }],
    ['an unknown language', { lang: 'de' }],
    ['a malformed question id', { questionId: 'x' }],
    ['a comment over 500 characters', { comment: 'a'.repeat(501) }],
    ['a malformed round id', { roundId: 'not-a-uuid' }],
    ['an extra field', { nickname: 'Mariia' }],
  ])('refuses %s with 400', async (_case, change) => {
    const res = await report({ questionId: QUESTION, lang: 'en', reason: 'typo', ...change });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ statusCode: 400, message: 'Request validation failed' });
    expect(await app.reports.list(10)).toEqual([]);
  });

  it('refuses a question that is not in the content with 404', async () => {
    const res = await report({ questionId: 'OPEN-doesnotexist00', lang: 'en', reason: 'typo' });

    expect(res.statusCode).toBe(404);
    expect(res.json().message).toBe('Question OPEN-doesnotexist00 not found');
  });

  it('limits one client to 10 reports in 10 minutes, without affecting others', async () => {
    const body = { questionId: QUESTION, lang: 'en', reason: 'other' };
    for (let i = 0; i < REPORTS_PER_WINDOW; i++) {
      expect((await report(body)).statusCode).toBe(201);
    }

    const blocked = await report(body);
    expect(blocked.statusCode).toBe(429);
    expect(blocked.json().message).toBe('Too many reports, try again later');
    expect((await report(body, '198.51.100.1')).statusCode).toBe(201);

    clock.advance(10 * 60);
    expect((await report(body)).statusCode).toBe(201);
  });
});

describe('RateLimiter', () => {
  it('allows the limit per window and starts over in the next window', () => {
    const limiter = new RateLimiter(2, 1000);

    expect([limiter.allow('a', 0), limiter.allow('a', 10), limiter.allow('a', 20)]).toEqual([
      true,
      true,
      false,
    ]);
    expect(limiter.allow('b', 20)).toBe(true);
    expect(limiter.allow('a', 1000)).toBe(true);
  });
});

/*
 * One contract, two stores, like the leaderboard: SQLite locally and in tests, Postgres in
 * production (runs when TEST_DATABASE_URL is set; CI starts a Postgres service).
 */
const PG_URL = process.env.TEST_DATABASE_URL;
const harnesses: [string, () => Promise<{ store: ReportStore; dispose: () => Promise<void> }>][] = [
  [
    'SQLite',
    async () => {
      const db = openDatabase(':memory:', FIXTURE);
      return { store: new SqliteReportStore(db), dispose: async () => db.close() };
    },
  ],
  ...(PG_URL
    ? [
        [
          'Postgres',
          async () => {
            const admin = new pg.Client({ connectionString: PG_URL });
            await admin.connect();
            await admin.query('DROP TABLE IF EXISTS question_reports');
            await admin.end();
            const store = await PostgresReportStore.connect(PG_URL);
            return { store, dispose: () => store.close() };
          },
        ] as [string, () => Promise<{ store: ReportStore; dispose: () => Promise<void> }>],
      ]
    : []),
];

describe.each(harnesses)('report store (%s)', (_name, make) => {
  let store: ReportStore;
  let dispose: () => Promise<void>;
  beforeEach(async () => {
    ({ store, dispose } = await make());
  });
  afterEach(async () => {
    await dispose();
  });

  const newReport = (overrides: Partial<NewReport> = {}): NewReport => ({
    questionId: QUESTION,
    lang: 'pl',
    reason: 'typo',
    comment: null,
    roundId: null,
    createdAt: 1_000,
    ...overrides,
  });

  it('returns increasing ids and lists the newest reports first, up to the limit', async () => {
    const first = await store.add(newReport({ createdAt: 1_000 }));
    const second = await store.add(newReport({ createdAt: 2_000, comment: 'Літера' }));
    const third = await store.add(newReport({ createdAt: 2_000 }));

    expect(second).toBeGreaterThan(first);
    expect((await store.list(10)).map((r) => r.id)).toEqual([third, second, first]);
    expect(await store.list(1)).toEqual([{ ...newReport({ createdAt: 2_000 }), id: third }]);
  });
});
