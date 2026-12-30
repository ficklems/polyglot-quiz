/**
 * Writes a review sheet for one questions file, one file of written explanations
 * (content/explanations/*.jsonl: each question with its new explanation) or one file of
 * Ukrainian translations (content/translations/uk/*.jsonl: the new Ukrainian next to EN and PL):
 *   npm run content:review-sheet -- content/questions/music-taylor-swift.jsonl docs/content-review/taylor-swift.md "Title"
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import {
  explanationOverrideSchema,
  questionRecordSchema,
  translationOverrideSchema,
} from '@pq/shared';
import { loadContent } from './load-content';
import {
  recordsWithTranslations,
  recordsWithWrittenExplanations,
  reviewSheet,
  type SheetOptions,
} from './review-sheet';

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
const first = rows[0] ?? {};
const kind =
  'localizations' in first ? 'questions' : 'explanation' in first ? 'explanations' : 'translations';
const archive = () => loadContent().questions.map((q) => q.record);
const records =
  kind === 'questions'
    ? rows.map((row) => questionRecordSchema.parse(row))
    : kind === 'explanations'
      ? recordsWithWrittenExplanations(
          rows.map((row) => explanationOverrideSchema.parse(row)),
          archive(),
        )
      : recordsWithTranslations(
          rows.map((row) => translationOverrideSchema.parse(row)),
          archive(),
        );
const options: SheetOptions =
  kind === 'translations'
    ? {
        intro: [
          'Check that the Ukrainian means the same as the English and reads naturally; names of bands, songs, albums and artists stay as in the original.',
          'Nothing here is shown in the game until approved: send Claude the ids that need fixes (with the fix), and the rest of the file is marked approved with `npm run content:approve-translations`.',
        ],
        checklist: ['UA approved'],
      }
    : {};

const target = resolve(root, output);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, reviewSheet(records, title ?? `Review: ${input}`, options) + '\n');
process.stdout.write(`Wrote ${records.length} questions to ${target}\n`);
