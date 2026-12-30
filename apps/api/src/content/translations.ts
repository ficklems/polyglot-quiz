import { z } from 'zod';
import type { QuestionRecord, TranslationOverride } from '@pq/shared';

export type TranslationResult =
  { record: QuestionRecord; problem?: undefined } | { record: QuestionRecord; problem: string };

const idsOf = (items: readonly { id: string }[] | undefined) =>
  (items ?? [])
    .map((i) => i.id)
    .sort()
    .join(',');

/**
 * Puts a written Ukrainian text in place of a record's machine translation. The row must
 * translate exactly the record's options (same ids), otherwise nothing changes and the problem
 * is returned for the content report. Never mutates the input record.
 */
export function withTranslation(
  record: QuestionRecord,
  row: TranslationOverride | undefined,
): TranslationResult {
  if (!row) return { record };
  const options = record.localizations.uk.options;
  if (!options) return { record, problem: `${row.id}: the record has no options to translate` };
  if (idsOf(row.options) !== idsOf(options)) {
    return {
      record,
      problem: `${row.id}: options ${idsOf(row.options)} do not match the record (${idsOf(options)})`,
    };
  }
  const textById = new Map(row.options.map((o) => [o.id, o.text]));
  return {
    record: {
      ...record,
      localizations: {
        ...record.localizations,
        uk: {
          ...record.localizations.uk,
          prompt: row.prompt,
          // Keep the record's option order; only the texts change.
          options: options.map((o) => ({ ...o, text: textById.get(o.id) ?? o.text })),
        },
      },
    },
  };
}

/**
 * The owner's approval of a reviewed file: every row becomes `approved` except the listed ids,
 * which stay (or become again) drafts. Ids listed but not in the file are returned so a typo
 * does not pass silently.
 */
export function approveTranslations(
  rows: readonly TranslationOverride[],
  except: ReadonlySet<string>,
): {
  rows: TranslationOverride[];
  approved: number;
  drafts: number;
  unknownExceptions: string[];
} {
  const updated = rows.map((row) => ({
    ...row,
    status: except.has(row.id) ? ('draft' as const) : ('approved' as const),
  }));
  // Rows the owner sent back lose their review state too: they change before the next look.
  const ids = new Set(rows.map((r) => r.id));
  return {
    rows: updated,
    approved: updated.filter((r) => r.status === 'approved').length,
    drafts: updated.filter((r) => r.status === 'draft').length,
    unknownExceptions: [...except].filter((id) => !ids.has(id)),
  };
}

/** The independent review of one translations or edits file: one verdict per row. */
export const translationReviewSchema = z.strictObject({
  file: z.string(),
  reviewer: z.string(),
  checklist: z.string(),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rows: z.array(
    z.strictObject({
      id: z.string(),
      /** ok: no problem; fixed: problems found and fixed; source_defect: the English is wrong, record quarantined. */
      verdict: z.enum(['ok', 'fixed', 'source_defect']),
      severity: z.enum(['error', 'minor']).optional(),
      problems: z.array(z.string()).optional(),
      note: z.string().optional(),
    }),
  ),
});
export type TranslationReview = z.infer<typeof translationReviewSchema>;

/**
 * Marks drafts `checked` once the independent review covers every row of the file. Approved
 * rows stay approved. A review that misses rows, or names rows not in the file, checks nothing.
 */
export function markChecked<T extends { id: string; status: TranslationOverride['status'] }>(
  rows: readonly T[],
  review: TranslationReview,
): { rows: T[]; checked: number; missing: string[]; unknown: string[] } {
  const reviewed = new Set(review.rows.map((r) => r.id));
  const ids = new Set(rows.map((r) => r.id));
  const missing = rows.filter((r) => !reviewed.has(r.id)).map((r) => r.id);
  const unknown = [...reviewed].filter((id) => !ids.has(id));
  if (missing.length || unknown.length) return { rows: [...rows], checked: 0, missing, unknown };
  const updated = rows.map((r) =>
    r.status === 'draft' ? { ...r, status: 'checked' as const } : r,
  );
  return {
    rows: updated,
    checked: updated.filter((r) => r.status === 'checked').length,
    missing,
    unknown,
  };
}
