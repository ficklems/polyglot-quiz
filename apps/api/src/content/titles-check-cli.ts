/**
 * Settles content/titles/titles.json offline: reads the kino-teatr.ua titles from the stored
 * pages, applies content/titles/decisions.json (reviewer, owner, approved batches) and marks
 * every title draft or checked (titles-verify.ts). Runs in the titles workflow after the
 * sources step, and locally after a decision changes.
 *   npm run content:titles-check
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_CONTENT_DIR } from './load-content';
import type { TitleEntry } from './titles';
import { checkTitles, parseKinoteatr, type TitleDecision } from './titles-verify';

const dir = join(DEFAULT_CONTENT_DIR, 'titles');
const path = join(dir, 'titles.json');
const decisionsPath = join(dir, 'decisions.json');
const decisions = existsSync(decisionsPath)
  ? (JSON.parse(readFileSync(decisionsPath, 'utf8')) as TitleDecision[])
  : [];
const entries = (JSON.parse(readFileSync(path, 'utf8')) as TitleEntry[]).map((e) => {
  const kinoteatr = parseKinoteatr(e.kinoteatrPage);
  if (e.status === 'not_found') return e;
  const { kinoteatr: _old, ...uk } = e.uk ?? {};
  void _old;
  return { ...e, uk: { ...uk, ...(kinoteatr ? { kinoteatr } : {}) } };
});
const checked = checkTitles(entries, decisions);
writeFileSync(path, JSON.stringify(checked, null, 1) + '\n');
const count = (r: TitleEntry['review']) => checked.filter((e) => e.review === r).length;
process.stdout.write(
  `${checked.length} titles: ${count('approved')} approved, ${count('checked')} checked, ${count('draft')} drafts\n`,
);
