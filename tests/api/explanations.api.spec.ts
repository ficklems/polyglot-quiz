import type { APIRequestContext } from '@playwright/test';
import { answerResultSchema, LANGUAGES, roundSchema, type Language } from '@pq/shared';
import { explanationOf } from '../data/questions';
import { expect, test } from '../fixtures';

const ANSWER_ONLY =
  /^\s*(?:the\s+)?correct answer|^\s*правильна відповідь|^\s*poprawna odpowiedź/iu;

/** Plays a round of one subcategory (every answer a time-out) and returns id → explanation. */
async function explanationsOf(request: APIRequestContext, subcategory: string, lang: Language) {
  const res = await request.post('/api/rounds', {
    data: { lang, region: 'all', selection: { subcategories: [subcategory] } },
  });
  expect(res.status(), await res.text()).toBe(201);
  const round = roundSchema.parse(await res.json());
  const found = new Map<string, string | null>();
  for (const [i, q] of round.questions.entries()) {
    if (i > 0) await request.post(`/api/rounds/${round.roundId}/next`);
    const answered = await request.post(`/api/rounds/${round.roundId}/answers`, {
      data: { questionId: q.id, optionId: null },
    });
    found.set(q.id, answerResultSchema.parse(await answered.json()).explanation);
  }
  return found;
}

test.describe('Explanations over the API', () => {
  for (const lang of LANGUAGES) {
    test(`Olympic host questions come with the explanation the content has, in ${lang}`, async ({
      request,
    }) => {
      const found = await explanationsOf(request, 'sports/olympic_hosts', lang);

      for (const [id, explanation] of found) {
        expect(explanation, id).toBe(explanationOf(id, lang));
        // The archive's own Olympic questions are explained; imported OPEN-* ones may not be.
        if (id.startsWith('SPORTS-EXT-')) expect(explanation, id).not.toBeNull();
      }
    });
  }

  for (const [subcategory, lang] of [
    ['music/polish_music', 'pl'],
    ['music/ukrainian_music', 'uk'],
    ['food/national_dishes', 'en'],
    ['film_tv/emoji', 'uk'],
    ['history/forensics', 'pl'],
  ] as const) {
    test(`every archive question is explained, never with a text that only repeats the answer (${subcategory}, ${lang})`, async ({
      request,
    }) => {
      const found = await explanationsOf(request, subcategory, lang);

      for (const [id, explanation] of found) {
        expect(explanation ?? '', id).not.toMatch(ANSWER_ONLY);
        // Imported OpenTriviaQA questions (OPEN-*) came without explanations.
        if (id.startsWith('OPEN-')) continue;
        expect(explanation, id).toBe(explanationOf(id, lang));
        expect(explanation?.length ?? 0, id).toBeGreaterThan(20);
      }
    });
  }
});
