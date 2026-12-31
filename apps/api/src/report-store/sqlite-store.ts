import type { Database } from '../db/database';
import {
  toReport,
  type NewReport,
  type ReportRow,
  type ReportStore,
  type StoredReport,
} from './store';

/** Local development and tests: reports in the same SQLite database as the rounds. */
export class SqliteReportStore implements ReportStore {
  constructor(private readonly db: Database) {}

  async add(report: NewReport): Promise<number> {
    const result = this.db
      .prepare(
        `INSERT INTO question_reports (question_id, lang, reason, comment, round_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        report.questionId,
        report.lang,
        report.reason,
        report.comment,
        report.roundId,
        report.createdAt,
      );
    return Number(result.lastInsertRowid);
  }

  async list(limit: number): Promise<StoredReport[]> {
    const rows = this.db
      .prepare('SELECT * FROM question_reports ORDER BY created_at DESC, id DESC LIMIT ?')
      .all(limit) as ReportRow[];
    return rows.map(toReport);
  }

  async close(): Promise<void> {
    // The database belongs to the app, which closes it.
  }
}
