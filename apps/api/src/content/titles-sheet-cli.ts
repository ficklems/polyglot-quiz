/**
 * Writes the review sheet for content/titles/titles.json:
 *   npm run content:titles-sheet
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DEFAULT_CONTENT_DIR } from './load-content';
import { titlesSheet, type TitleEntry } from './titles';

const entries = JSON.parse(
  readFileSync(join(DEFAULT_CONTENT_DIR, 'titles', 'titles.json'), 'utf8'),
) as TitleEntry[];
const out = resolve(DEFAULT_CONTENT_DIR, '..', 'docs', 'content-review', 'titles.md');
writeFileSync(
  out,
  titlesSheet(entries, 'Review sheet: film, series and book titles (phase 7a)') + '\n',
);
process.stdout.write(`Wrote ${entries.length} titles to ${out}\n`);
