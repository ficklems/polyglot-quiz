/**
 * Records the owner's verdict on a sample (sampling.ts). With at most `acceptMax` wrong rows the
 * batch is approved: every checked row of the translations or edits file becomes `approved`, or every
 * checked title gets an approved decision in content/titles/decisions.json. Fix the rows she
 * reported before running it. With more wrong rows the batch is rejected (exit code 2).
 *   npm run content:accept-sample -- S-001 [--errors 3,17]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { textEditSchema, translationOverrideSchema } from '@pq/shared';
import { decideSample } from './sampling';
import { REPO_ROOT, TITLES_FILE, ownerDate, readSamples, writeSamples } from './sample-file';
import type { TitleEntry } from './titles';
import { writeTitlesSheet } from './titles-sheet-file';
import { checkTitles, decisionOf, type TitleDecision } from './titles-verify';

const args = process.argv.slice(2);
const id = args.find((a) => /^S-\d{3,}$/.test(a));
const errorsAt = args.indexOf('--errors');
const errors =
  errorsAt >= 0 ? (args[errorsAt + 1] ?? '').split(',').filter(Boolean).map(Number) : [];
const log = readSamples();
const sample = log.find((s) => s.id === id);
if (!sample) {
  console.error(
    'Usage: content:accept-sample -- <S-001> [--errors n,n] (a sample from content/review/samples.json)',
  );
  process.exit(1);
}
const decided = decideSample(sample, errors, ownerDate());
writeSamples(log.map((s) => (s.id === decided.id ? decided : s)));
if (!decided.result!.accepted) {
  process.stdout.write(
    `${decided.id} rejected: ${decided.result!.errors.length} wrong rows (at most ${decided.acceptMax} allowed). Fix the batch and draw a new sample.\n`,
  );
  process.exit(2);
}

const path = resolve(REPO_ROOT, decided.target);
if (decided.target === TITLES_FILE) {
  const entries = JSON.parse(readFileSync(path, 'utf8')) as TitleEntry[];
  const decisionsPath = resolve(REPO_ROOT, 'content/titles/decisions.json');
  const decisions = existsSync(decisionsPath)
    ? (JSON.parse(readFileSync(decisionsPath, 'utf8')) as TitleDecision[])
    : [];
  const byTitle = new Map(decisions.map((d) => [d.title, d]));
  for (const e of entries.filter((e) => e.review === 'checked')) {
    byTitle.set(e.title, { ...decisionOf(e), approved: true });
  }
  const all = [...byTitle.values()].sort((a, b) => a.title.localeCompare(b.title));
  writeFileSync(decisionsPath, JSON.stringify(all, null, 1) + '\n');
  const checked = checkTitles(entries, all);
  writeFileSync(path, JSON.stringify(checked, null, 1) + '\n');
  await writeTitlesSheet(checked);
  process.stdout.write(
    `${decided.id} accepted: ${checked.filter((e) => e.review === 'approved').length} titles approved\n`,
  );
} else {
  const schema = decided.target.includes('/edits/') ? textEditSchema : translationOverrideSchema;
  const rows = readFileSync(path, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => schema.parse(JSON.parse(line)));
  const updated = rows.map((r) =>
    r.status === 'checked' ? { ...r, status: 'approved' as const } : r,
  );
  writeFileSync(path, updated.map((r) => JSON.stringify(r)).join('\n') + '\n');
  process.stdout.write(
    `${decided.id} accepted: ${updated.filter((r) => r.status === 'approved').length} rows approved in ${decided.target}\n`,
  );
}
