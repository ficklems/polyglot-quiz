/**
 * Marks the rows of one Ukrainian translation file as approved by the owner, except the ids she
 * listed as still needing work (those stay drafts):
 *   npm run content:approve-translations -- content/translations/uk/music-001.jsonl --except OPEN-a,OPEN-b
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { translationOverrideSchema } from '@pq/shared';
import { approveTranslations } from './translations';

const args = process.argv.slice(2);
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--except');
const exceptIndex = args.indexOf('--except');
const except = new Set(
  exceptIndex >= 0
    ? (args[exceptIndex + 1] ?? '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    : [],
);
if (!file) {
  console.error('Usage: content:approve-translations -- <translations.jsonl> [--except id,id]');
  process.exit(1);
}
// npm runs workspace scripts from the workspace folder; paths are given from the repo root.
const path = resolve(process.env.INIT_CWD ?? process.cwd(), file);
const rows = readFileSync(path, 'utf8')
  .split('\n')
  .filter((line) => line.trim() !== '')
  .map((line) => translationOverrideSchema.parse(JSON.parse(line)));

const result = approveTranslations(rows, except);
if (result.unknownExceptions.length > 0) {
  console.error(`Not in this file: ${result.unknownExceptions.join(', ')}`);
  process.exit(1);
}
writeFileSync(path, result.rows.map((row) => JSON.stringify(row)).join('\n') + '\n');
process.stdout.write(
  `Approved ${result.approved} rows, ${result.drafts} left as drafts in ${file}\n`,
);
