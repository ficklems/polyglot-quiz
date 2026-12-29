import type { FastifyInstance } from 'fastify';
import { answerResultSchema, type Round, type RoundQuestion } from '@pq/shared';
import { afterEach, describe, expect, it } from 'vitest';
import {
  answer,
  buildTestApp,
  correctAnswerOf,
  FakeClock,
  next,
  startRound,
  wrongAnswerOf,
} from './helpers';

let app: FastifyInstance;
afterEach(async () => app?.close());

// memes (incl. one order and one matching question) + general: 21 questions, 20 drawn.
const BODY = {
  selection: { categories: ['memes', 'general'] },
  questionCount: 20 as const,
  seed: 7,
};

/** Answers questions correctly up to the one of `kind`, which is returned to the test. */
async function reach(round: Round, kind: RoundQuestion['kind']) {
  for (const [i, q] of round.questions.entries()) {
    if (i > 0) await next(app, round.roundId);
    if (q.kind === kind) return q;
    await answer(app, round.roundId, { questionId: q.id, ...correctAnswerOf(q.id) });
  }
  throw new Error(`No ${kind} question in the round`);
}

describe('order and matching questions in a round', () => {
  it('are served with their own shape, no answer key, and 40 seconds', async () => {
    app = await buildTestApp();

    const round = await startRound(app, BODY);
    const order = round.questions.find((q) => q.kind === 'order');
    const matching = round.questions.find((q) => q.kind === 'matching');

    expect(order).toMatchObject({ format: 'order', timeLimitSeconds: 40 });
    expect(matching).toMatchObject({ format: 'matching', timeLimitSeconds: 40 });
    expect(matching && 'left' in matching && matching.left).toHaveLength(3);
    expect(JSON.stringify(round)).not.toMatch(/orderedOptionIds|pairs/);
  });

  it('scores a correct order and reveals the correct order', async () => {
    app = await buildTestApp();
    const round = await startRound(app, BODY);
    const q = await reach(round, 'order');

    const res = await answer(app, round.roundId, { questionId: q.id, ...correctAnswerOf(q.id) });

    expect(answerResultSchema.parse(res.json())).toMatchObject({
      correct: true,
      correctOrder: ['o3', 'o1', 'o2'],
      correctOptionId: null,
    });
  });

  it('gives no points for a wrong matching and reveals the pairs', async () => {
    app = await buildTestApp();
    const round = await startRound(app, BODY);
    const q = await reach(round, 'matching');

    const res = await answer(app, round.roundId, { questionId: q.id, ...wrongAnswerOf(q.id) });

    const result = answerResultSchema.parse(res.json());
    expect(result).toMatchObject({ correct: false, pointsAwarded: 0 });
    expect(result.correctPairs).toHaveLength(3);
  });

  it('rejects the wrong answer shape for the question with 400 and keeps it open', async () => {
    app = await buildTestApp();
    const round = await startRound(app, BODY);
    const q = await reach(round, 'order');

    const wrongShape = await answer(app, round.roundId, { questionId: q.id, optionId: 'o1' });
    const after = await answer(app, round.roundId, { questionId: q.id, ...correctAnswerOf(q.id) });

    expect(wrongShape.statusCode).toBe(400);
    expect(after.statusCode).toBe(200);
  });

  it('allows 40 seconds (plus grace) for a matching question', async () => {
    const clock = new FakeClock();
    app = await buildTestApp(clock);
    const round = await startRound(app, BODY);
    const q = await reach(round, 'matching');

    clock.advance(35);
    const res = await answer(app, round.roundId, { questionId: q.id, ...correctAnswerOf(q.id) });

    expect(answerResultSchema.parse(res.json())).toMatchObject({ correct: true, timedOut: false });
  });

  it('rejects an answer with both an optionId and an order (400)', async () => {
    app = await buildTestApp();
    const round = await startRound(app, BODY);

    const res = await app.inject({
      method: 'POST',
      url: `/api/rounds/${round.roundId}/answers`,
      payload: { questionId: round.questions[0]!.id, optionId: 'o1', order: ['o1', 'o2'] },
    });

    expect(res.statusCode).toBe(400);
  });
});
