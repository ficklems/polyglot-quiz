import type { FastifyInstance } from 'fastify';
import { createReportSchema, type ReportCreated } from '@pq/shared';
import { HttpError, notFound } from '../../lib/http-errors';
import { RateLimiter } from '../../lib/rate-limit';
import type { Clock } from '../rounds/service';

export type ReportsRoutesOptions = {
  now: Clock;
  /** Whether a question id exists in the content (reports for unknown ids are refused). */
  knownQuestion: (id: string) => boolean;
  /** Reports per client per window; REPORTS_PER_WINDOW by default. */
  perWindow?: number;
};

/** At most 10 reports per client in 10 minutes: plenty for a player, little for a script. */
export const REPORTS_PER_WINDOW = 10;
export const REPORT_WINDOW_MS = 10 * 60 * 1000;

export async function reportsRoutes(
  app: FastifyInstance,
  { now, knownQuestion, perWindow = REPORTS_PER_WINDOW }: ReportsRoutesOptions,
): Promise<void> {
  const limiter = new RateLimiter(perWindow, REPORT_WINDOW_MS);

  app.post('/reports', async (request, reply): Promise<ReportCreated> => {
    const body = createReportSchema.parse(request.body ?? {});
    if (!knownQuestion(body.questionId)) throw notFound(`Question ${body.questionId} not found`);
    if (!limiter.allow(request.ip, now())) {
      throw new HttpError(429, 'Too Many Requests', 'Too many reports, try again later');
    }
    const id = await app.reports.add({
      questionId: body.questionId,
      lang: body.lang,
      reason: body.reason,
      comment: body.comment ? body.comment : null,
      roundId: body.roundId ?? null,
      createdAt: now(),
    });
    reply.status(201);
    return { id };
  });
}
