import type { APIRequestContext } from '@playwright/test';
import { roundSchema } from '@pq/shared';
import { translatedIds, ukrainianPrompt } from '../data/questions';
import { expect, test } from '../fixtures';

async function review(request: APIRequestContext, lang: string, questionIds: string[]) {
  return request.post('/api/rounds', {
    data: { mode: 'review_mistakes', lang, questionIds },
  });
}

test.describe('Ukrainian translations over the API', () => {
  test('a draft translation is not served in Ukrainian before the owner approves it', async ({
    request,
  }) => {
    const drafts = translatedIds('draft').slice(0, 5);
    test.skip(drafts.length === 0, 'every translation is approved');

    const res = await review(request, 'uk', drafts);

    expect(res.status()).toBe(422);
  });

  test('the same questions are still played in English', async ({ request }) => {
    const drafts = translatedIds('draft').slice(0, 5);
    test.skip(drafts.length === 0, 'every translation is approved');

    const res = await review(request, 'en', drafts);
    expect(res.status()).toBe(201);
    const round = roundSchema.parse(await res.json());

    expect(round.questions.map((q) => q.id).sort()).toEqual([...drafts].sort());
  });

  test('an approved translation is played in Ukrainian with its written text', async ({
    request,
  }) => {
    const approved = translatedIds('approved').slice(0, 5);
    test.skip(approved.length === 0, 'no translation approved yet');

    const res = await review(request, 'uk', approved);
    expect(res.status()).toBe(201);
    const round = roundSchema.parse(await res.json());

    for (const q of round.questions) expect(q.text, q.id).toBe(ukrainianPrompt(q.id));
  });
});
