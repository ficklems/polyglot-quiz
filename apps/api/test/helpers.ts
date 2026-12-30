import type { FastifyInstance } from 'fastify';
import {
  needsSource,
  roundSchema,
  type AnswerRequest,
  type CreateRoundInput,
  type Round,
} from '@pq/shared';
import { join } from 'node:path';
import { buildApp, type BuildAppOptions } from '../src/app';
import { loadContent, type ContentBundle } from '../src/content/load-content';

/** Small, fixed content for fast tests: the 45 legacy questions plus special cases in "memes". */
export const FIXTURE_DIR = join(import.meta.dirname, 'fixtures', 'content');
export const FIXTURE: ContentBundle = loadContent(FIXTURE_DIR);

/** A clock the test moves by hand. */
export class FakeClock {
  constructor(public current = Date.UTC(2026, 0, 1)) {}
  now = () => this.current;
  advance(seconds: number) {
    this.current += seconds * 1000;
  }
}

/** A fresh app with its own in-memory database (and, optionally, a fake clock). */
export function buildTestApp(
  clock?: FakeClock,
  content: ContentBundle = FIXTURE,
  extra: Partial<BuildAppOptions> = {},
) {
  return buildApp({
    dbPath: ':memory:',
    corsOrigins: [],
    logLevel: 'silent',
    content,
    ...extra,
    ...(clock ? { now: clock.now } : {}),
  });
}

export async function startRound(
  app: FastifyInstance,
  body: Partial<CreateRoundInput> = {},
): Promise<Round> {
  const res = await app.inject({
    method: 'POST',
    url: '/api/rounds',
    // A topic round of "general" unless the test picks another source (or a mode without one).
    payload: {
      ...(body.selection || body.collectionId || (body.mode && !needsSource(body.mode))
        ? {}
        : { topicId: 'general' }),
      lang: 'en',
      // The fixture's history and part of music are regional (UA/PL/CE); "all" keeps every
      // fixture question eligible. Region rules have their own tests in settings.test.ts.
      region: 'all',
      seed: 42,
      ...body,
    },
  });
  if (res.statusCode !== 201) {
    throw new Error(`startRound failed: ${res.statusCode} ${res.body}`);
  }
  return roundSchema.parse(res.json());
}

export function answer(app: FastifyInstance, roundId: string, body: AnswerRequest) {
  return app.inject({ method: 'POST', url: `/api/rounds/${roundId}/answers`, payload: body });
}

export function next(app: FastifyInstance, roundId: string) {
  return app.inject({ method: 'POST', url: `/api/rounds/${roundId}/next` });
}

/**
 * Plays a whole round and returns its id. The first `correctAnswers` questions are answered
 * correctly, the rest wrongly, so the final score is known in advance.
 */
export async function playRound(
  app: FastifyInstance,
  { correctAnswers = 10, ...body }: Partial<CreateRoundInput> & { correctAnswers?: number } = {},
): Promise<string> {
  const round = await startRound(app, body);
  for (const [i, q] of round.questions.entries()) {
    if (i > 0) await next(app, round.roundId);
    const body = i < correctAnswers ? correctAnswerOf(q.id) : wrongAnswerOf(q.id);
    await answer(app, round.roundId, { questionId: q.id, ...body });
  }
  return round.roundId;
}

export function submitScore(app: FastifyInstance, payload: Record<string, unknown>) {
  return app.inject({ method: 'POST', url: '/api/leaderboard', payload });
}

/** The test oracle: correct and wrong option ids straight from the fixture content. */
export function correctOptionOf(questionId: string): string {
  const q = FIXTURE.questions.find((x) => x.record.id === questionId);
  if (!q || !('correctOptionId' in q.record.answer))
    throw new Error(`Unknown question ${questionId}`);
  return q.record.answer.correctOptionId;
}

export function wrongOptionOf(questionId: string): string {
  return correctOptionOf(questionId) === 'o1' ? 'o2' : 'o1';
}

type AnswerBody = Omit<AnswerRequest, 'questionId'>;

function keyOf(questionId: string) {
  const q = FIXTURE.questions.find((x) => x.record.id === questionId);
  if (!q) throw new Error(`Unknown question ${questionId}`);
  return q.record.answer;
}

/** The right answer in the shape its kind needs: optionId, order or pairs. */
export function correctAnswerOf(questionId: string): AnswerBody {
  const key = keyOf(questionId);
  if ('orderedOptionIds' in key) return { order: key.orderedOptionIds };
  if ('pairs' in key) return { pairs: key.pairs };
  return { optionId: key.correctOptionId };
}

/** A wrong answer of the right shape: another option, the reversed order, shifted pairs. */
export function wrongAnswerOf(questionId: string): AnswerBody {
  const key = keyOf(questionId);
  if ('orderedOptionIds' in key) return { order: [...key.orderedOptionIds].reverse() };
  if ('pairs' in key) {
    const rights = key.pairs.map((p) => p.rightId);
    return {
      pairs: key.pairs.map((p, i) => ({
        leftId: p.leftId,
        rightId: rights[(i + 1) % rights.length]!,
      })),
    };
  }
  return { optionId: wrongOptionOf(questionId) };
}
