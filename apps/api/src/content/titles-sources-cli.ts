/**
 * Adds the second and third sources to content/titles/titles.json: IMDb titles for Ukraine and
 * Poland (IMDb non-commercial dataset title.akas) and the kino-teatr.ua page of each film
 * (its id comes from Wikidata). Needs the internet, so it runs in GitHub Actions after
 * titles-lookup-cli.ts; titles-check-cli.ts then decides offline.
 *   npm run content:titles-sources
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { createGunzip } from 'node:zlib';
import { DEFAULT_CONTENT_DIR } from './load-content';
import type { TitleEntry } from './titles';

const USER_AGENT = 'polyglot-quiz-titles/1.0 (https://github.com/ficklems/polyglot-quiz)';
const AKAS = 'https://datasets.imdbws.com/title.akas.tsv.gz';
const KINOTEATR = 'https://kino-teatr.ua';
const dir = join(DEFAULT_CONTENT_DIR, 'titles');
const path = join(dir, 'titles.json');
const entries = JSON.parse(readFileSync(path, 'utf8')) as TitleEntry[];
const works = entries.filter((e) => e.status !== 'not_found');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function imdbTitles(ids: Set<string>) {
  const found = new Map<string, { UA: string[]; PL: string[] }>();
  const res = await fetch(AKAS, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok || !res.body) throw new Error(`IMDb dataset answered ${res.status}`);
  const lines = createInterface({
    input: Readable.fromWeb(res.body as Parameters<typeof Readable.fromWeb>[0]).pipe(
      createGunzip(),
    ),
    crlfDelay: Infinity,
  });
  for await (const line of lines) {
    const tab = line.indexOf('\t');
    if (!ids.has(line.slice(0, tab))) continue;
    // titleId, ordering, title, region, language, types, attributes, isOriginalTitle
    const [id, , title, region, language] = line.split('\t');
    if ((region !== 'UA' && region !== 'PL') || !title || language === 'ru') continue;
    const t = found.get(id!) ?? { UA: [], PL: [] };
    if (!t[region].includes(title)) t[region].push(title);
    found.set(id!, t);
  }
  return found;
}

/** Honors kino-teatr.ua's robots.txt for the film pages. */
async function kinoteatrAllowed(): Promise<boolean> {
  const res = await fetch(`${KINOTEATR}/robots.txt`, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) return true;
  let applies = false;
  for (const raw of (await res.text()).split('\n')) {
    const [key, value = ''] = raw.split(':').map((s) => s.trim());
    if (/^user-agent$/i.test(key ?? '')) applies = value === '*';
    else if (applies && /^disallow$/i.test(key ?? '') && value) {
      if ('/uk/main/film/film_id/1.phtml'.startsWith(value) || value === '/') return false;
    }
  }
  return true;
}

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&rsquo;/g, '’')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

async function kinoteatrPage(id: string): Promise<NonNullable<TitleEntry['kinoteatrPage']>> {
  try {
    const res = await fetch(`${KINOTEATR}/uk/main/film/film_id/${id}.phtml`, {
      headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'uk' },
      redirect: 'follow',
    });
    if (!res.ok) return { error: `HTTP ${res.status}` };
    const html = await res.text();
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1];
    const og = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i.exec(html)?.[1];
    return {
      ...(h1 ? { h1: decode(h1) } : {}),
      ...(og ? { ogTitle: decode(og) } : {}),
    };
  } catch (error) {
    return { error: String(error).slice(0, 200) };
  }
}

const imdbIds = new Set(works.map((e) => e.ids?.imdb).filter((x): x is string => !!x));
const imdb = await imdbTitles(imdbIds);
process.stdout.write(`IMDb: ${imdb.size} of ${imdbIds.size} works have UA or PL titles\n`);

const pages = new Map<string, NonNullable<TitleEntry['kinoteatrPage']>>();
if (await kinoteatrAllowed()) {
  const ids = [...new Set(works.map((e) => e.ids?.kinoteatr).filter((x): x is string => !!x))];
  for (const [i, id] of ids.entries()) {
    pages.set(id, await kinoteatrPage(id));
    if ((i + 1) % 100 === 0) process.stdout.write(`kino-teatr.ua: ${i + 1}/${ids.length}\n`);
    await sleep(600);
  }
} else {
  process.stdout.write('kino-teatr.ua: film pages disallowed by robots.txt, skipped\n');
}

const updated = entries.map((e) => {
  const akas = e.ids?.imdb ? imdb.get(e.ids.imdb) : undefined;
  const page = e.ids?.kinoteatr ? pages.get(e.ids.kinoteatr) : undefined;
  if (e.status === 'not_found') return e;
  return {
    ...e,
    uk: { ...e.uk, ...(akas?.UA.length ? { imdb: akas.UA } : {}) },
    pl: { ...e.pl, ...(akas?.PL.length ? { imdb: akas.PL } : {}) },
    ...(page ? { kinoteatrPage: page } : {}),
  };
});
writeFileSync(path, JSON.stringify(updated, null, 1) + '\n');

// The Filmweb link format, for the owner's sample sheets.
const formatter = await fetch(
  `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent('SELECT ?f WHERE { wd:P5032 wdt:P1630 ?f } LIMIT 1')}`,
  { headers: { 'User-Agent': USER_AGENT, Accept: 'application/sparql-results+json' } },
)
  .then((r) => r.json() as Promise<{ results: { bindings: { f: { value: string } }[] } }>)
  .then((j) => j.results.bindings[0]?.f.value)
  .catch(() => undefined);
writeFileSync(
  join(dir, 'sources.json'),
  JSON.stringify(
    {
      imdb: { dataset: AKAS, works: imdbIds.size, withLocalTitles: imdb.size },
      kinoteatr: { pages: pages.size, errors: [...pages.values()].filter((p) => p.error).length },
      ...(formatter ? { filmwebFormat: formatter } : {}),
    },
    null,
    2,
  ) + '\n',
);
process.stdout.write(`kino-teatr.ua: ${pages.size} pages\n`);
