import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '../fixtures';
import {
  answerResultSchema,
  apiErrorSchema,
  LANGUAGES,
  POINTS_PER_CORRECT,
  QUESTIONS_PER_ROUND,
  roundSchema,
  roundSummarySchema,
  type Round,
} from '@pq/shared';
import { correctAnswerBody, correctOptionId, explanationOf } from '../data/questions';

async function createRound(
  request: APIRequestContext,
  body: Record<string, unknown> = {},
): Promise<Round> {
  const res = await request.post('/api/rounds', {
    data: { topicId: 'history', lang: 'en', ...body },
  });
  expect(res.status()).toBe(201);
  return roundSchema.parse(await res.json());
}

test.describe('POST /api/rounds', () => {
  for (const lang of LANGUAGES) {
    test(`creates a round in ${lang} matching the contract @smoke`, async ({ request }) => {
      const round = await createRound(request, { lang });

      expect(round.lang).toBe(lang);
      expect(round.questions).toHaveLength(QUESTIONS_PER_ROUND);
    });
  }

  test('does not leak correct answers in the response body', async ({ request }) => {
    const res = await request.post('/api/rounds', {
      data: { topicId: 'general', lang: 'en' },
    });

    // Question texts may contain the word "correct", so check for answer fields instead.
    expect(await res.text()).not.toMatch(/"(correctOptionId|answer|orderedOptionIds|pairs)"/);
    // strictObject: any extra field (like a leaked answer) fails the contract.
    roundSchema.parse(await res.json());
  });

  test('is reproducible with a seed', async ({ request }) => {
    const a = await createRound(request, { seed: 2026 });
    const b = await createRound(request, { seed: 2026 });

    expect(b.questions).toEqual(a.questions);
  });

  const invalid: Array<[string, Record<string, unknown>, number]> = [
    ['unknown topic', { topicId: 'astrology', lang: 'en' }, 404],
    ['unsupported language', { topicId: 'history', lang: 'de' }, 400],
    ['missing body fields', {}, 400],
    ['seed as a string', { topicId: 'history', lang: 'en', seed: '42' }, 400],
  ];
  for (const [name, data, status] of invalid) {
    test(`rejects ${name} with ${status}`, async ({ request }) => {
      const res = await request.post('/api/rounds', { data });

      expect(res.status()).toBe(status);
      apiErrorSchema.parse(await res.json());
    });
  }
});

test.describe('Playing a round over the API', () => {
  test('a full round with every answer correct scores the maximum', async ({ request }) => {
    const round = await createRound(request);

    for (const [i, q] of round.questions.entries()) {
      if (i > 0) {
        expect((await request.post(`/api/rounds/${round.roundId}/next`)).status()).toBe(204);
      }
      const res = await request.post(`/api/rounds/${round.roundId}/answers`, {
        data: { questionId: q.id, ...correctAnswerBody(q.id) },
      });
      const result = answerResultSchema.parse(await res.json());
      expect(result.correct).toBe(true);
    }

    const summary = roundSummarySchema.parse(
      await (await request.get(`/api/rounds/${round.roundId}`)).json(),
    );
    expect(summary).toMatchObject({
      finished: true,
      correctCount: QUESTIONS_PER_ROUND,
      score: QUESTIONS_PER_ROUND * POINTS_PER_CORRECT,
    });
  });

  test('every answer comes with the question explanation in the round language, or null', async ({
    request,
  }) => {
    const round = await createRound(request, { lang: 'pl' });

    for (const [i, q] of round.questions.entries()) {
      if (i > 0) await request.post(`/api/rounds/${round.roundId}/next`);
      const res = await request.post(`/api/rounds/${round.roundId}/answers`, {
        data: { questionId: q.id, ...correctAnswerBody(q.id) },
      });
      const result = answerResultSchema.parse(await res.json());
      expect(result.explanation, q.id).toBe(explanationOf(q.id, 'pl'));
    }
  });

  test('a time-out (null option) gives no points', async ({ request }) => {
    const round = await createRound(request);
    const q = round.questions[0]!;

    const res = await request.post(`/api/rounds/${round.roundId}/answers`, {
      data: { questionId: q.id, optionId: null },
    });

    expect(answerResultSchema.parse(await res.json())).toMatchObject({
      timedOut: true,
      correct: false,
      pointsAwarded: 0,
      correctOptionId: correctOptionId(q.id),
    });
  });

  test('answering the same question twice returns 409', async ({ request }) => {
    const round = await createRound(request);
    const data = { questionId: round.questions[0]!.id, optionId: 'o1' };
    await request.post(`/api/rounds/${round.roundId}/answers`, { data });

    const res = await request.post(`/api/rounds/${round.roundId}/answers`, { data });

    expect(res.status()).toBe(409);
  });

  test('"next" cannot restart a question that is already running', async ({ request }) => {
    const round = await createRound(request);

    const res = await request.post(`/api/rounds/${round.roundId}/next`);

    expect(res.status()).toBe(409);
  });

  test('unknown round returns 404', async ({ request }) => {
    const res = await request.get('/api/rounds/7f1d2c3b-0000-4000-8000-000000000000');

    expect(res.status()).toBe(404);
    expect(apiErrorSchema.parse(await res.json()).error).toBe('Not Found');
  });
});

test.describe('Map questions over the API', () => {
  test('come with pins (coordinates) and without the place names', async ({ request }) => {
    const round = await createRound(request, {
      topicId: undefined,
      selection: { subcategories: ['geography/map_locations'] },
    });

    const maps = round.questions.filter((q) => q.kind === 'map');
    expect(maps.length).toBeGreaterThan(0);
    for (const q of maps) {
      expect(q).toMatchObject({ format: 'guess_location', timeLimitSeconds: 20 });
      expect(q).not.toHaveProperty('options');
    }
  });
});
