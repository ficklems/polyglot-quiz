import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { DEFAULT_CONTENT_DIR, loadContent } from './load-content';
import { titlesSheet, type TitleEntry } from './titles';

export const TITLES_SHEET = resolve(
  DEFAULT_CONTENT_DIR,
  '..',
  'docs',
  'content-review',
  'titles.md',
);

/** Writes docs/content-review/titles.md, formatted like the rest of the repo. */
export async function writeTitlesSheet(entries: readonly TitleEntry[]): Promise<void> {
  const prompts = new Map(
    loadContent().questions.map((q) => [q.record.id, q.record.localizations.en.prompt]),
  );
  const markdown = titlesSheet(
    entries,
    'Review sheet: film, series and book titles (phase 7a)',
    prompts,
  );
  const options = (await resolveConfig(TITLES_SHEET)) ?? {};
  writeFileSync(TITLES_SHEET, await format(markdown, { ...options, filepath: TITLES_SHEET }));
}
