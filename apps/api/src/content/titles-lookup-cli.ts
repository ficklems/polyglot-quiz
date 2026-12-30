/**
 * Looks the titles of content/titles/candidates.json up on Wikidata and writes
 * content/titles/titles.json (UA/PL labels, Wikipedia article titles, the chosen work and what
 * to check). Needs the internet, so it runs in GitHub Actions (.github/workflows/titles.yml).
 * Decisions (reviewer, owner, approved batches) live in decisions.json and are applied by
 * titles-check-cli.ts, so a new lookup never loses them.
 *   npm run content:titles-lookup
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_CONTENT_DIR } from './load-content';
import {
  chooseMatch,
  parseResults,
  titlesQuery,
  type TitleCandidate,
  type TitleEntry,
  type WikidataRow,
} from './titles';

const ENDPOINT = 'https://query.wikidata.org/sparql';
// Wikimedia asks automated clients to identify themselves.
const USER_AGENT = 'polyglot-quiz-titles/1.0 (https://github.com/ficklems/polyglot-quiz)';
const BATCH = 60;

const dir = join(DEFAULT_CONTENT_DIR, 'titles');
const candidates = JSON.parse(
  readFileSync(join(dir, 'candidates.json'), 'utf8'),
) as TitleCandidate[];
const outPath = join(dir, 'titles.json');

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function query(sparql: string): Promise<WikidataRow[]> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ query: sparql }),
    });
    if (res.ok) return parseResults((await res.json()) as Parameters<typeof parseResults>[0]);
    if (attempt >= 4 || (res.status !== 429 && res.status < 500)) {
      throw new Error(`Wikidata answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
    await sleep(attempt * 10_000);
  }
}

async function lookUp(titles: string[], alias: boolean): Promise<WikidataRow[]> {
  const rows: WikidataRow[] = [];
  for (let i = 0; i < titles.length; i += BATCH) {
    rows.push(...(await query(titlesQuery(titles.slice(i, i + BATCH), alias))));
    process.stdout.write(
      `${alias ? 'aliases' : 'labels'}: ${Math.min(i + BATCH, titles.length)}/${titles.length}\n`,
    );
    await sleep(1000);
  }
  return rows;
}

const byLabel = (rows: WikidataRow[]) => {
  const map = new Map<string, WikidataRow[]>();
  for (const row of rows) map.set(row.label, [...(map.get(row.label) ?? []), row]);
  return map;
};

const labelRows = byLabel(
  await lookUp(
    candidates.map((c) => c.title),
    false,
  ),
);
let entries = candidates.map((c) => chooseMatch(c, labelRows.get(c.title) ?? []));
// Some works are known in English by another name ("1984" for Nineteen Eighty-Four).
const missing = entries.filter((e) => e.status === 'not_found').map((e) => e.title);
const aliasRows = byLabel(await lookUp(missing, true));
entries = entries.map((e, i) =>
  e.status === 'not_found' && aliasRows.has(e.title)
    ? { ...chooseMatch(candidates[i]!, aliasRows.get(e.title)!), matchedBy: 'alias' as const }
    : e,
);

writeFileSync(outPath, JSON.stringify(entries, null, 1) + '\n');
const count = (s: TitleEntry['status']) => entries.filter((e) => e.status === s).length;
process.stdout.write(
  `Wrote ${entries.length} titles: ${count('found')} found, ${count('ambiguous')} ambiguous, ${count('not_found')} not found\n`,
);
