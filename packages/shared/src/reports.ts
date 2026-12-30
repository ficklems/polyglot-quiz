import { z } from 'zod';
import { languageSchema } from './languages';
import { questionIdSchema } from './rounds';

// ---------- POST /api/reports ----------

/**
 * "Report a mistake" (owner's decision, 2026-12-31): a player flags a question they think is
 * wrong. Reports feed the content review; nothing changes in the game by itself.
 */
export const REPORT_REASONS = ['wrong_answer', 'translation', 'typo', 'other'] as const;
export const reportReasonSchema = z.enum(REPORT_REASONS);
export type ReportReason = z.infer<typeof reportReasonSchema>;

export const MAX_REPORT_COMMENT = 500;

export const createReportSchema = z.strictObject({
  questionId: questionIdSchema,
  /** The language the question was shown in: a translation problem is per language. */
  lang: languageSchema,
  reason: reportReasonSchema,
  comment: z.string().trim().max(MAX_REPORT_COMMENT).optional(),
  roundId: z.uuid().optional(),
});
export type CreateReportInput = z.infer<typeof createReportSchema>;

export const reportCreatedSchema = z.strictObject({ id: z.number().int().positive() });
export type ReportCreated = z.infer<typeof reportCreatedSchema>;
