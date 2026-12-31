import type { Language, ReportReason } from '@pq/shared';

export type NewReport = {
  questionId: string;
  lang: Language;
  reason: ReportReason;
  comment: string | null;
  roundId: string | null;
  createdAt: number;
};

export type StoredReport = NewReport & { id: number };

/**
 * Where player reports live. Like leaderboard entries they must outlive a restart, so in
 * production they go to Postgres; locally and in tests to SQLite. Both pass the same tests.
 */
export interface ReportStore {
  add(report: NewReport): Promise<number>;
  /** Newest first. */
  list(limit: number): Promise<StoredReport[]>;
  close(): Promise<void>;
}

export type ReportRow = {
  id: number | string;
  question_id: string;
  lang: string;
  reason: string;
  comment: string | null;
  round_id: string | null;
  created_at: number | string;
};

/** Postgres returns BIGINT as strings; SQLite as numbers. */
export const toReport = (row: ReportRow): StoredReport => ({
  id: Number(row.id),
  questionId: row.question_id,
  lang: row.lang as Language,
  reason: row.reason as ReportReason,
  comment: row.comment,
  roundId: row.round_id,
  createdAt: Number(row.created_at),
});
