import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { DEFAULT_CONTENT_DIR } from './load-content';
import { titlesSheet, type TitleEntry } from './titles';

export const TITLES_SHEET = resolve(
  DEFAULT_CONTENT_DIR,
  '..',
  'docs',
  'content-review',
  'titles.md',
);

/** Writes docs/content-review/titles.md, formatted like the rest of the repo. */
// Markdown goes through Prettier so a regenerated sheet diffs cleanly.
export async function writeTitlesSheet(entries: readonly TitleEntry[]): Promise<void> {
  const markdown = titlesSheet(entries, 'Film, series and book titles: status (phase 7a)');
  const options = (await resolveConfig(TITLES_SHEET)) ?? {};
  writeFileSync(TITLES_SHEET, await format(markdown, { ...options, filepath: TITLES_SHEET }));
}
