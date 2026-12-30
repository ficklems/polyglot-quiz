/**
 * Marks the drafts of a translations or edits file `checked` after the independent review
 * (content/review/translations/<name>.json or content/review/edits/<name>.json) covered every row:
 *   npm run content:mark-checked -- content/translations/uk/music-001.jsonl content/review/translations/music-001.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { textEditSchema, translationOverrideSchema } from '@pq/shared';
import { markChecked, translationReviewSchema } from './translations';

const [file, reviewFile] = process.argv.slice(2);
if (!file || !reviewFile) {
  console.error('Usage: content:mark-checked -- <translations.jsonl> <review.json>');
  process.exit(1);
}
// npm runs workspace scripts from the workspace folder; paths are given from the repo root.
const root = process.env.INIT_CWD ?? process.cwd();
const path = resolve(root, file);
const rows = readFileSync(path, 'utf8')
  .split('\n')
  .filter((line) => line.trim() !== '')
  // Translations (content/translations/uk) and text edits (content/edits/<lang>) share the flow.
  .map((line) =>
    (path.includes('/edits/') ? textEditSchema : translationOverrideSchema).parse(JSON.parse(line)),
  );
const review = translationReviewSchema.parse(
  JSON.parse(readFileSync(resolve(root, reviewFile), 'utf8')),
);
const result = markChecked(rows, review);
if (result.missing.length || result.unknown.length) {
  if (result.missing.length) console.error(`Not reviewed: ${result.missing.join(', ')}`);
  if (result.unknown.length) console.error(`Not in the file: ${result.unknown.join(', ')}`);
  process.exit(1);
}
writeFileSync(path, result.rows.map((row) => JSON.stringify(row)).join('\n') + '\n');
process.stdout.write(`${result.checked} rows checked in ${file}\n`);
