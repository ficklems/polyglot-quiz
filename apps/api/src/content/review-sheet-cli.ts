/**
 * Writes a review sheet for one questions file, or for one file of written explanations
 * (content/explanations/*.jsonl: the sheet then shows each question with its new explanation):
 *   npm run content:review-sheet -- content/questions/music-taylor-swift.jsonl docs/content-review/taylor-swift.md "Title"
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { explanationOverrideSchema, questionRecordSchema } from '@pq/shared';
import { loadContent } from './load-content';
import { recordsWithWrittenExplanations, reviewSheet } from './review-sheet';

const [input, output, title] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: content:review-sheet -- <questions.jsonl[.gz]> <sheet.md> [title]');
  process.exit(1);
}
// npm runs workspace scripts from the workspace folder; paths are given from the repo root.
const root = resolve(process.env.INIT_CWD ?? process.cwd());
const raw = readFileSync(resolve(root, input));
const text = input.endsWith('.gz') ? gunzipSync(raw).toString('utf8') : raw.toString('utf8');
const rows = text
  .split('\n')
  .filter((line) => line.trim() !== '')
  .map((line) => JSON.parse(line) as Record<string, unknown>);
const isExplanationFile = rows.length > 0 && !('localizations' in rows[0]!);
const records = isExplanationFile
  ? recordsWithWrittenExplanations(
      rows.map((row) => explanationOverrideSchema.parse(row)),
      loadContent().questions.map((q) => q.record),
    )
  : rows.map((row) => questionRecordSchema.parse(row));

const target = resolve(root, output);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, reviewSheet(records, title ?? `Review: ${input}`) + '\n');
process.stdout.write(`Wrote ${records.length} questions to ${target}\n`);
