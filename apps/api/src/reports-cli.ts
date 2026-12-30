/**
 * Lists the newest player reports ("report a mistake") with the question they are about:
 *   npm run reports:list                      (local SQLite, DB_PATH)
 *   DATABASE_URL=postgres://… npm run reports:list   (production; the URL stays on your machine)
 * Writes Markdown to stdout, so it can go into a review note.
 */
import { loadConfig } from './config';
import { loadContent } from './content/load-content';
import { openDatabase } from './db/database';
import { PostgresReportStore } from './report-store/postgres-store';
import { SqliteReportStore } from './report-store/sqlite-store';
import type { ReportStore } from './report-store/store';

const config = loadConfig();
const content = loadContent();
const store: ReportStore = config.databaseUrl
  ? await PostgresReportStore.connect(config.databaseUrl)
  : new SqliteReportStore(openDatabase(config.dbPath, content));
const reports = await store.list(Number(process.argv[2] ?? 200));
await store.close();

const byId = new Map(content.questions.map((q) => [q.record.id, q.record]));
const cell = (s: string) => s.replaceAll('|', '\\|').replace(/\s+/g, ' ');
const lines = [
  `# Player reports (${reports.length}, newest first)`,
  '',
  '| When | Question | Lang | Reason | Comment | Text shown |',
  '| --- | --- | --- | --- | --- | --- |',
  ...reports.map((r) => {
    const record = byId.get(r.questionId);
    const shown = record ? record.localizations[r.lang].prompt : '(no longer in the content)';
    return `| ${new Date(r.createdAt).toISOString().slice(0, 16)} | ${r.questionId} | ${r.lang} | ${r.reason} | ${cell(r.comment ?? '')} | ${cell(shown)} |`;
  }),
];
process.stdout.write(lines.join('\n') + '\n');
