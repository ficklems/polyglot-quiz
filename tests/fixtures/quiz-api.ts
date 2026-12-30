import { expect, type APIRequestContext, type TestInfo } from '@playwright/test';
import {
  leaderboardResponseSchema,
  overallResponseSchema,
  roundSchema,
  submitScoreResponseSchema,
  type LeaderboardResponse,
  type OverallResponse,
  type Round,
} from '@pq/shared';
import { correctAnswerBody, wrongAnswerBody } from '../data/questions';

/** Thin API client for tests: sets up state over HTTP instead of clicking through the UI. */
export class QuizApi {
  constructor(private readonly request: APIRequestContext) {}

  async createRound(body: Record<string, unknown> = {}): Promise<Round> {
    const res = await this.request.post('/api/rounds', {
      // A "general" topic round unless the test picks another source (or a random mix).
      data: {
        ...('selection' in body || 'collectionId' in body || body.mode === 'random_mix'
          ? {}
          : { topicId: 'general' }),
        lang: 'en',
        ...body,
      },
    });
    expect(res.status(), await res.text()).toBe(201);
    return roundSchema.parse(await res.json());
  }

  /** Plays a whole round: the first `correctAnswers` right, the rest wrong. Returns the round. */
  async playRound(correctAnswers: number, body: Record<string, unknown> = {}): Promise<Round> {
    const round = await this.createRound(body);
    for (const [i, q] of round.questions.entries()) {
      if (i > 0) await this.request.post(`/api/rounds/${round.roundId}/next`);
      const answer = i < correctAnswers ? correctAnswerBody(q.id) : wrongAnswerBody(q.id);
      const res = await this.request.post(`/api/rounds/${round.roundId}/answers`, {
        data: { questionId: q.id, ...answer },
      });
      expect(res.status()).toBe(200);
    }
    return round;
  }

  submit(data: Record<string, unknown>) {
    return this.request.post('/api/leaderboard', { data });
  }

  async submitOk(roundId: string, nickname: string) {
    const res = await this.submit({ roundId, nickname });
    expect(res.status(), await res.text()).toBe(201);
    return submitScoreResponseSchema.parse(await res.json()).entry;
  }

  async overall(): Promise<OverallResponse> {
    const res = await this.request.get('/api/leaderboard/overall');
    expect(res.status()).toBe(200);
    return overallResponseSchema.parse(await res.json());
  }

  async board(params: Record<string, string> = {}): Promise<LeaderboardResponse> {
    const res = await this.request.get('/api/leaderboard', { params });
    expect(res.status()).toBe(200);
    return leaderboardResponseSchema.parse(await res.json());
  }
}

/**
 * All tests share one server, so each test signs its entries with its own nickname
 * (≤ 20 characters, allowed characters only).
 */
export function uniqueNickname(testInfo: TestInfo, prefix = 'pw'): string {
  const stamp = (Date.now() % 1e8).toString(36);
  return `${prefix}${testInfo.workerIndex}_${testInfo.repeatEachIndex}_${stamp}`.slice(0, 20);
}
