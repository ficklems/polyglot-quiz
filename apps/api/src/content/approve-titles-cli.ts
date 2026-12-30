/**
 * Approves the reviewed titles of content/titles/titles.json, except the numbers given (the
 * "#" column of docs/content-review/titles.md), then rewrites the sheet:
 *   npm run content:approve-titles -- [--except 12,45]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_CONTENT_DIR } from './load-content';
import { approveTitles, type TitleEntry } from './titles';
import { writeTitlesSheet } from './titles-sheet-file';

const args = process.argv.slice(2);
const at = args.indexOf('--except');
const except = at >= 0 ? (args[at + 1] ?? '').split(',').filter(Boolean).map(Number) : [];
const path = join(DEFAULT_CONTENT_DIR, 'titles', 'titles.json');
const result = approveTitles(JSON.parse(readFileSync(path, 'utf8')) as TitleEntry[], except);
if (result.unknownNumbers.length) {
  process.stderr.write(`No such numbers: ${result.unknownNumbers.join(', ')}\n`);
  process.exit(1);
}
writeFileSync(path, JSON.stringify(result.entries, null, 1) + '\n');
await writeTitlesSheet(result.entries);
process.stdout.write(`${result.approved} approved, ${result.drafts} still drafts\n`);
