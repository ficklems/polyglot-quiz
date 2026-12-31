import { reportCreatedSchema } from '@pq/shared';
import { expect, test } from '../fixtures';

test.describe('POST /api/reports', () => {
  test('saves a report about a question in a round', async ({ request, quizApi }) => {
    const round = await quizApi.createRound();

    const res = await request.post('/api/reports', {
      data: {
        questionId: round.questions[0]!.id,
        roundId: round.roundId,
        lang: 'en',
        reason: 'wrong_answer',
        comment: 'Checked on Wikipedia',
      },
    });

    expect(res.status()).toBe(201);
    expect(reportCreatedSchema.parse(await res.json()).id).toBeGreaterThan(0);
  });

  test('refuses an unknown reason with 400 and details', async ({ request, quizApi }) => {
    const round = await quizApi.createRound();

    const res = await request.post('/api/reports', {
      data: { questionId: round.questions[0]!.id, lang: 'en', reason: 'boring' },
    });

    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toBe('Request validation failed');
    expect(body.details[0].path).toBe('reason');
  });

  test('refuses a question that is not in the content with 404', async ({ request }) => {
    const res = await request.post('/api/reports', {
      data: { questionId: 'OPEN-notinthecontent', lang: 'uk', reason: 'translation' },
    });

    expect(res.status()).toBe(404);
  });
});
