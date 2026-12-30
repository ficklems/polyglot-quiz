/**
 * Writes the review sheet for content/titles/titles.json (docs/content-review/titles.md):
 *   npm run content:titles-sheet
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_CONTENT_DIR } from './load-content';
import { type TitleEntry } from './titles';
import { TITLES_SHEET, writeTitlesSheet } from './titles-sheet-file';

const entries = JSON.parse(
  readFileSync(join(DEFAULT_CONTENT_DIR, 'titles', 'titles.json'), 'utf8'),
) as TitleEntry[];
await writeTitlesSheet(entries);
process.stdout.write(`Wrote ${entries.length} titles to ${TITLES_SHEET}\n`);
