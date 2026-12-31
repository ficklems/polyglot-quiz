import pg from 'pg';
import {
  toReport,
  type NewReport,
  type ReportRow,
  type ReportStore,
  type StoredReport,
} from './store';

// No foreign keys: rounds live in the local SQLite, which a free host wipes on restart.
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS question_reports (
    id          BIGSERIAL PRIMARY KEY,
    question_id TEXT NOT NULL,
    lang        TEXT NOT NULL,
    reason      TEXT NOT NULL,
    comment     TEXT,
    round_id    TEXT,
    created_at  BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS question_reports_by_question ON question_reports (question_id);
`;

/** Production: reports in the hosted Postgres (Neon), next to the leaderboard. */
export class PostgresReportStore implements ReportStore {
  private constructor(private readonly pool: pg.Pool) {}

  static async connect(connectionString: string): Promise<PostgresReportStore> {
    // Reports are rare; one or two connections leave room for the leaderboard on Neon's free plan.
    const pool = new pg.Pool({ connectionString, max: 2, idleTimeoutMillis: 30_000 });
    await pool.query(SCHEMA);
    return new PostgresReportStore(pool);
  }

  async add(report: NewReport): Promise<number> {
    const inserted = await this.pool.query<{ id: string }>(
      `INSERT INTO question_reports (question_id, lang, reason, comment, round_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        report.questionId,
        report.lang,
        report.reason,
        report.comment,
        report.roundId,
        report.createdAt,
      ],
    );
    return Number(inserted.rows[0]!.id);
  }

  async list(limit: number): Promise<StoredReport[]> {
    const rows = await this.pool.query<ReportRow>(
      'SELECT * FROM question_reports ORDER BY created_at DESC, id DESC LIMIT $1',
      [limit],
    );
    return rows.rows.map(toReport);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
