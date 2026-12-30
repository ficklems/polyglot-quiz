import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { DEFAULT_CONTENT_DIR } from './load-content';
import type { SampleRecord } from './sampling';

export const REPO_ROOT = resolve(DEFAULT_CONTENT_DIR, '..');
export const SAMPLES_LOG = join(DEFAULT_CONTENT_DIR, 'review', 'samples.json');
export const TITLES_FILE = 'content/titles/titles.json';

export const readSamples = (): SampleRecord[] =>
  existsSync(SAMPLES_LOG) ? (JSON.parse(readFileSync(SAMPLES_LOG, 'utf8')) as SampleRecord[]) : [];

export const writeSamples = (log: readonly SampleRecord[]) =>
  writeFileSync(SAMPLES_LOG, JSON.stringify(log, null, 2) + '\n');

export const sampleSheetPath = (id: string) =>
  join(REPO_ROOT, 'docs', 'content-review', 'samples', `${id}.md`);

/** Writes a Markdown file through Prettier, like the rest of the repo. */
export async function writeMarkdown(path: string, markdown: string): Promise<void> {
  mkdirSync(dirname(path), { recursive: true });
  const options = (await resolveConfig(path)) ?? {};
  writeFileSync(path, await format(markdown, { ...options, filepath: path }));
}

/** Today in the owner's time zone (Warsaw): samples are drawn and decided on her calendar. */
export const ownerDate = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(now);
