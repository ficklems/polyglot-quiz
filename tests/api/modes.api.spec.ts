import type { APIRequestContext } from '@playwright/test';
import { LANGUAGES, roundSchema, type Round } from '@pq/shared';
import { categoryOf } from '../data/questions';
import { expect, test } from '../fixtures';

async function create(request: APIRequestContext, data: Record<string, unknown>) {
  return request.post('/api/rounds', { data: { lang: 'en', ...data } });
}

test.describe('Random mix over the API', () => {
  for (const lang of LANGUAGES) {
    test(`spreads a round over many categories in ${lang}`, async ({ request }) => {
      const res = await create(request, { mode: 'random_mix', lang });
      expect(res.status()).toBe(201);
      const round: Round = roundSchema.parse(await res.json());

      const categories = new Set(round.questions.map((q) => categoryOf(q.id)));
      // The default region splits 10 questions about 4 regional + 6 international, each part
      // one per category, so at least 6 different categories (7–10 seen over 900 seeds).
      expect(categories.size).toBeGreaterThanOrEqual(6);
      expect(round).toMatchObject({ mode: 'random_mix', timed: true, ranked: false });
    });
  }

  test('rejects a topic with 400: a random mix chooses its own questions', async ({ request }) => {
    const res = await create(request, { mode: 'random_mix', topicId: 'general' });

    expect(res.status()).toBe(400);
  });
});

test.describe('Learning mode over the API', () => {
  test('a learning round is untimed and not ranked @smoke', async ({ request }) => {
    const res = await create(request, { mode: 'learning', topicId: 'general' });
    expect(res.status()).toBe(201);

    expect(roundSchema.parse(await res.json())).toMatchObject({
      mode: 'learning',
      timed: false,
      ranked: false,
      topicId: 'general',
    });
  });

  test('without a topic, selection or themed quiz is rejected with 400', async ({ request }) => {
    const res = await create(request, { mode: 'learning' });

    expect(res.status()).toBe(400);
  });

  test('an unknown mode is rejected with 400', async ({ request }) => {
    const res = await create(request, { mode: 'multiplayer', topicId: 'general' });

    expect(res.status()).toBe(400);
  });
});

test.describe('Review mistakes over the API', () => {
  test('plays the sent questions and reports the ones it cannot play', async ({
    request,
    quizApi,
  }) => {
    const missed = (await quizApi.createRound({ topicId: 'history', seed: 7 })).questions
      .slice(0, 3)
      .map((q) => q.id);

    const res = await create(request, {
      mode: 'review_mistakes',
      questionIds: [...missed, 'NOPE-404'],
    });
    expect(res.status()).toBe(201);
    const round = roundSchema.parse(await res.json());

    expect(round.questions.map((q) => q.id).sort()).toEqual([...missed].sort());
    expect(round).toMatchObject({
      mode: 'review_mistakes',
      timed: false,
      ranked: false,
      unavailableIds: ['NOPE-404'],
    });
  });

  test('says when none of the questions can be played (422)', async ({ request }) => {
    const res = await create(request, { mode: 'review_mistakes', questionIds: ['NOPE-404'] });

    expect(res.status()).toBe(422);
  });

  test('needs questionIds (400)', async ({ request }) => {
    const res = await create(request, { mode: 'review_mistakes' });

    expect(res.status()).toBe(400);
  });
});
