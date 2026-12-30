/**
 * Checks the spelling of every Ukrainian translation with Hunspell (spellcheck.ts):
 *   npm run content:spellcheck [-- --strict]
 * Needs `hunspell` and the uk_UA dictionary (in CI: apt-get install hunspell hunspell-uk).
 * Without them it says so and exits 0, unless --strict. With --strict, unknown words fail it.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { translationOverrideSchema } from '@pq/shared';
import { DEFAULT_CONTENT_DIR } from './load-content';
import { spellingReport, wordsToCheck } from './spellcheck';

const strict = process.argv.includes('--strict');
const dir = join(DEFAULT_CONTENT_DIR, 'translations', 'uk');
const rows = readdirSync(dir)
  .filter((f) => f.endsWith('.jsonl'))
  .flatMap((f) =>
    readFileSync(join(dir, f), 'utf8')
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => translationOverrideSchema.parse(JSON.parse(line)))
      .map((r) => ({ id: r.id, texts: [r.prompt, ...r.options.map((o) => o.text)] })),
  );
const words = [...new Set(rows.flatMap((r) => r.texts.flatMap(wordsToCheck)))];
const hunspell = spawnSync('hunspell', ['-d', 'uk_UA', '-l'], {
  input: words.join('\n'),
  encoding: 'utf8',
});
if (hunspell.error || hunspell.status !== 0) {
  process.stdout.write(
    `Hunspell with the uk_UA dictionary is not available here (${hunspell.error?.message ?? hunspell.stderr.trim()}).\n`,
  );
  process.exit(strict ? 1 : 0);
}
const unknown = new Set(hunspell.stdout.split('\n').filter(Boolean));
const allowPath = join(DEFAULT_CONTENT_DIR, 'review', 'spelling-allowlist-uk.txt');
const allowlist = new Set(
  existsSync(allowPath)
    ? readFileSync(allowPath, 'utf8')
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
    : [],
);
const report = spellingReport(rows, unknown, allowlist);
const lines = [
  `## Ukrainian spelling: ${words.length} words in ${rows.length} rows, ${report.length} unknown`,
  '',
  ...report.map(
    (r) => `- **${r.word}**: ${r.ids.slice(0, 5).join(', ')}${r.ids.length > 5 ? ' …' : ''}`,
  ),
];
process.stdout.write(lines.join('\n') + '\n');
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
process.exit(strict && report.length ? 1 : 0);
