import type { FastifyInstance } from 'fastify';
import { POINTS_PER_CORRECT, roundSummarySchema, TIME_LIMIT_SECONDS } from '@pq/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { TIME_GRACE_SECONDS } from '../src/routes/rounds/service';
import {
  answer,
  buildTestApp,
  correctAnswerOf,
  correctOptionOf,
  FakeClock,
  FIXTURE,
  startRound,
  wrongAnswerOf,
} from './helpers';

let app: FastifyInstance;
afterEach(async () => app?.close());

const categoryOf = (id: string) =>
  FIXTURE.questions.find((q) => q.record.id === id)!.record.category;
const difficultyOf = (id: string) =>
  FIXTURE.questions.find((q) => q.record.id === id)!.record.difficulty;

/** The validation messages of a 400 response. */
function issues(res: { json: () => { details: { message: string }[] } }): string[] {
  return res.json().details.map((d) => d.message);
}

function createRound(payload: Record<string, unknown>) {
  return app.inject({ method: 'POST', url: '/api/rounds', payload: { lang: 'en', ...payload } });
}

describe('Random mix', () => {
  it('draws from every category in equal shares, whatever their size', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'random_mix' });

    const counts = new Map<string, number>();
    for (const q of round.questions) {
      const category = categoryOf(q.id);
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
    // The fixture has 4 categories; 10 questions split 3/3/2/2.
    expect([...counts.keys()].sort()).toEqual(['general', 'history', 'memes', 'music']);
    expect(Math.max(...counts.values()) - Math.min(...counts.values())).toBeLessThanOrEqual(1);
  });

  it('is timed, not ranked and has no topic or themed quiz', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'random_mix' });

    expect(round).toMatchObject({
      mode: 'random_mix',
      timed: true,
      ranked: false,
      topicId: null,
      collectionId: null,
    });
  });

  it('still follows the round settings', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'random_mix', difficulty: 'medium' });

    expect(round.questions.map((q) => difficultyOf(q.id))).toEqual(
      round.questions.map(() => 'medium'),
    );
  });

  it('says honestly when the settings leave too few questions (422)', async () => {
    app = await buildTestApp();
    const res = await createRound({ mode: 'random_mix', difficulty: 'easy', region: 'all' });

    expect(res.statusCode).toBe(422);
    expect(res.json().message).toMatch(/^The random mix has \d+ questions in "en"/);
  });

  for (const source of [
    { topicId: 'general' },
    { selection: { categories: ['music'] } },
    { collectionId: 'fifth_grader' },
  ]) {
    it(`rejects a source (${Object.keys(source)[0]}) with 400`, async () => {
      app = await buildTestApp();
      const res = await createRound({ mode: 'random_mix', ...source });

      expect(res.statusCode).toBe(400);
      expect(issues(res)).toContainEqual(expect.stringContaining('chooses its own questions'));
    });
  }
});

describe('Learning mode', () => {
  it('is untimed and never ranked, even for a standard topic round', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'learning' });

    expect(round).toMatchObject({
      mode: 'learning',
      timed: false,
      ranked: false,
      topicId: 'general',
    });
  });

  it('accepts an answer however long the player thinks', async () => {
    const clock = new FakeClock();
    app = await buildTestApp(clock);
    const round = await startRound(app, { mode: 'learning' });
    const q = round.questions[0]!;

    clock.advance(10 * 60);
    const res = await answer(app, round.roundId, { questionId: q.id, ...correctAnswerOf(q.id) });

    expect(res.json()).toMatchObject({
      correct: true,
      timedOut: false,
      pointsAwarded: POINTS_PER_CORRECT,
    });
  });

  it('"show the answer" (optionId null) gives no points and reveals the answer', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'learning' });
    const q = round.questions[0]!;

    const res = await answer(app, round.roundId, { questionId: q.id, optionId: null });

    expect(res.json()).toMatchObject({
      correct: false,
      timedOut: true,
      pointsAwarded: 0,
      correctOptionId: correctOptionOf(q.id),
    });
  });

  it('a wrong answer is still wrong', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'learning' });
    const q = round.questions[0]!;

    const res = await answer(app, round.roundId, { questionId: q.id, ...wrongAnswerOf(q.id) });

    expect(res.json()).toMatchObject({ correct: false, timedOut: false, pointsAwarded: 0 });
  });

  it('works with a themed quiz too', async () => {
    app = await buildTestApp();
    const res = await createRound({
      mode: 'learning',
      collectionId: 'fifth_grader',
      region: 'all',
      seed: 1,
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      mode: 'learning',
      collectionId: 'fifth_grader',
      ranked: false,
    });
  });

  it('needs a source like a classic round (400)', async () => {
    app = await buildTestApp();
    const res = await createRound({ mode: 'learning' });

    expect(res.statusCode).toBe(400);
    expect(issues(res)).toContain('Send exactly one of topicId, selection or collectionId');
  });
});

describe('Modes in general', () => {
  it('a round is classic and timed unless asked otherwise', async () => {
    const clock = new FakeClock();
    app = await buildTestApp(clock);
    const round = await startRound(app);
    const q = round.questions[0]!;

    expect(round).toMatchObject({ mode: 'classic', timed: true });
    clock.advance(TIME_LIMIT_SECONDS + TIME_GRACE_SECONDS + 1);
    const res = await answer(app, round.roundId, { questionId: q.id, ...correctAnswerOf(q.id) });
    expect(res.json()).toMatchObject({ correct: false, timedOut: true });
  });

  it('rejects an unknown mode with 400', async () => {
    app = await buildTestApp();
    const res = await createRound({ mode: 'speedrun', topicId: 'general' });

    expect(res.statusCode).toBe(400);
  });

  it('the round summary tells the mode', async () => {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'random_mix' });
    const res = await app.inject({ method: 'GET', url: `/api/rounds/${round.roundId}` });

    expect(roundSummarySchema.parse(res.json())).toMatchObject({
      mode: 'random_mix',
      ranked: false,
    });
  });
});
