import type { QuestionRecord } from '@pq/shared';

/**
 * Phase 7a: official Ukrainian and Polish titles of films, series and books. Questions name
 * these works in English; a translation must use the title the work was released under in
 * Ukraine and Poland (or keep the original), never a literal translation. This module finds
 * the titles in the questions, builds the Wikidata queries and picks the matching work. The
 * network part runs in GitHub Actions (titles-lookup-cli.ts), where the internet is reachable.
 */

export type TitleKind = 'film' | 'series' | 'book';

export type TitleCandidate = {
  title: string;
  /** What the question calls the work; empty when it does not say. */
  kinds: TitleKind[];
  /** Years the question gives next to the title ("the 2002 film …"). */
  years: number[];
  questionIds: string[];
};

const CATEGORIES = new Set(['film_tv', 'animation', 'literature', 'pop_culture']);

const KIND_WORDS: [TitleKind, RegExp][] = [
  ['film', /\b(film|movie|motion picture|feature)s?\b/i],
  [
    'series',
    /\b(tv|television|series|show|sitcom|soap|drama|miniseries|mini-series|cartoon|anime|program|programme)s?\b/i,
  ],
  ['book', /\b(novel|book|story|tale|poem|play|trilogy|saga|novella|comic)s?\b/i],
];
/** Quotes after these words are songs, games or brands: original names, never localized. */
const NOT_A_TITLE =
  /\b(song|single|album|track|band|game|video game|magazine|newspaper|brand|company|line|slogan|catchphrase|motto|word|phrase)s?\b/i;

const normalizeTitle = (s: string) =>
  s
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[,.;:?!]+$/, '')
    .trim();

/** A quoted span that reads like a title: short, no sentence inside, starts with a capital or digit. */
function looksLikeTitle(span: string): boolean {
  const words = span.split(' ');
  return (
    words.length <= 8 &&
    span.length >= 2 &&
    /^[\p{Lu}\p{N}]/u.test(span) &&
    !/[.!?]\s/.test(span) &&
    !/\b(I|you|we|my|your)\b/.test(span)
  );
}

function kindsIn(context: string): TitleKind[] {
  return KIND_WORDS.filter(([, re]) => re.test(context)).map(([k]) => k);
}

const OPTION_TITLES =
  /^(which|what)\s+(?:\d{4}\s+)?(?:(animated|tv|television)\s+)?(film|movie|series|show|sitcom|cartoon|novel|book|play)\b/i;

/** Titles the English prompts quote, plus options when the prompt asks for a film, show or book. */
export function titleCandidates(records: readonly QuestionRecord[]): TitleCandidate[] {
  const byTitle = new Map<string, TitleCandidate>();
  const add = (title: string, kinds: TitleKind[], years: number[], id: string) => {
    const key = normalizeTitle(title);
    if (!looksLikeTitle(key)) return;
    const c = byTitle.get(key) ?? { title: key, kinds: [], years: [], questionIds: [] };
    c.kinds = [...new Set([...c.kinds, ...kinds])].sort();
    c.years = [...new Set([...c.years, ...years])].sort();
    if (!c.questionIds.includes(id)) c.questionIds.push(id);
    byTitle.set(key, c);
  };

  for (const record of records) {
    if (!CATEGORIES.has(record.category)) continue;
    const prompt = record.localizations.en.prompt;
    for (const m of prompt.matchAll(/["“]([^"“”]{2,80})["”]/g)) {
      const before = prompt.slice(Math.max(0, m.index - 45), m.index);
      if (NOT_A_TITLE.test(before.slice(-20))) continue;
      const kinds = kindsIn(before);
      // Without a word like "film" or "novel" only literature and screen categories count.
      if (kinds.length === 0 && record.category === 'pop_culture') continue;
      const years = [...before.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)].map((y) => Number(y[1]));
      add(m[1]!, kinds, years, record.id);
    }
    const asks = OPTION_TITLES.exec(prompt);
    if (asks && record.type === 'multiple_choice') {
      const kinds = kindsIn(asks[0]);
      for (const option of record.localizations.en.options ?? []) {
        if (!/^\d+$/.test(option.text)) add(option.text, kinds, [], record.id);
      }
    }
  }
  return [...byTitle.values()].sort((a, b) => a.title.localeCompare(b.title));
}

/** Wikidata classes a work of each kind is an instance of. */
export const CLASSES: Record<TitleKind, string[]> = {
  film: [
    'Q11424', // film
    'Q24869', // feature film
    'Q29168811', // animated feature film
    'Q202866', // animated film
    'Q506240', // television film
    'Q93204', // documentary film
    'Q24856', // film series
    'Q226730', // silent film
  ],
  series: [
    'Q5398426', // television series
    'Q581714', // animated television series
    'Q117467246', // animated television series (newer class)
    'Q1259759', // miniseries
    'Q15416', // television program
    'Q63952888', // anime television series
    'Q526877', // web series
  ],
  book: [
    'Q7725634', // literary work
    'Q8261', // novel
    'Q571', // book
    'Q47461344', // written work
    'Q49084', // short story
    'Q25379', // play
    'Q5185279', // poem
    'Q1667921', // novel series
    'Q277759', // book series
    'Q725377', // graphic novel
  ],
};

const sparqlString = (s: string, lang: string) =>
  `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"@${lang}`;

/**
 * Wikidata keeps a name shared by many languages once, under "mul", and drops the English
 * label when it is the same: "Titanic" (1997) has no English label at all. Match both.
 */
const LABEL_LANGUAGES = ['en', 'mul'];

/** One query for a batch of English titles; `alias` matches alternative labels instead. */
export function titlesQuery(titles: readonly string[], alias = false): string {
  const classes = [...new Set(Object.values(CLASSES).flat())].map((q) => `wd:${q}`).join(' ');
  return `SELECT ?label ?item ?class ?year ?links ?uk ?pl ?ukwiki ?plwiki WHERE {
  VALUES ?label { ${titles.flatMap((t) => LABEL_LANGUAGES.map((l) => sparqlString(t, l))).join(' ')} }
  ?item ${alias ? 'skos:altLabel' : 'rdfs:label'} ?label ;
        wdt:P31 ?class ;
        wikibase:sitelinks ?links .
  VALUES ?class { ${classes} }
  OPTIONAL { ?item wdt:P577 ?date . BIND(YEAR(?date) AS ?year) }
  OPTIONAL { ?item rdfs:label ?uk . FILTER(LANG(?uk) = "uk") }
  OPTIONAL { ?item rdfs:label ?pl . FILTER(LANG(?pl) = "pl") }
  OPTIONAL { ?u schema:about ?item ; schema:isPartOf <https://uk.wikipedia.org/> ; schema:name ?ukwiki . }
  OPTIONAL { ?p schema:about ?item ; schema:isPartOf <https://pl.wikipedia.org/> ; schema:name ?plwiki . }
}`;
}

export type WikidataRow = {
  label: string;
  item: string;
  class: string;
  year?: number;
  links: number;
  uk?: string;
  pl?: string;
  ukwiki?: string;
  plwiki?: string;
};

type Binding = Record<string, { value: string } | undefined>;

/** SPARQL JSON results → plain rows (ids without the entity URL prefix). */
export function parseResults(json: { results: { bindings: Binding[] } }): WikidataRow[] {
  const id = (url?: string) => url?.replace('http://www.wikidata.org/entity/', '');
  return json.results.bindings.map((b) => ({
    label: b.label!.value,
    item: id(b.item!.value)!,
    class: id(b.class!.value)!,
    ...(b.year ? { year: Number(b.year.value) } : {}),
    links: Number(b.links?.value ?? 0),
    ...(b.uk ? { uk: b.uk.value } : {}),
    ...(b.pl ? { pl: b.pl.value } : {}),
    ...(b.ukwiki ? { ukwiki: b.ukwiki.value } : {}),
    ...(b.plwiki ? { plwiki: b.plwiki.value } : {}),
  }));
}

export type LocalTitle = {
  /** The title to use, or undefined: keep the original. */
  title?: string;
  /** Wikidata label and Wikipedia article title (without "(film, 1997)"), when they exist. */
  label?: string;
  article?: string;
};

export type TitleEntry = {
  title: string;
  kinds: TitleKind[];
  years: number[];
  questionIds: string[];
  status: 'found' | 'ambiguous' | 'not_found';
  /** What the owner should look at, if anything. */
  notes: string[];
  wikidata?: string;
  year?: number;
  uk?: LocalTitle;
  pl?: LocalTitle;
  alternatives?: { wikidata: string; year?: number; links: number; uk?: string; pl?: string }[];
  /** The owner confirms every title before translations use it. */
  review: 'draft' | 'approved';
};

/** "Титанік (фільм, 1997)" → "Титанік": labels and articles both carry such qualifiers. */
const stripQualifier = (title?: string) => title?.replace(/\s*\([^)]*\)\s*$/, '').trim();

function localTitle(rawLabel?: string, rawArticle?: string): LocalTitle {
  const label = stripQualifier(rawLabel);
  const article = stripQualifier(rawArticle);
  return {
    ...(label || article ? { title: article ?? label } : {}),
    ...(label ? { label } : {}),
    ...(article ? { article } : {}),
  };
}

/**
 * Picks the work a question means among the Wikidata items with its English title: the kind
 * the question names, then the year it gives, then the best-known item (most Wikipedia
 * articles). When another item is nearly as well known and nothing else decides, the entry is
 * marked ambiguous for the owner.
 */
export function chooseMatch(candidate: TitleCandidate, rows: readonly WikidataRow[]): TitleEntry {
  const base = {
    title: candidate.title,
    kinds: candidate.kinds,
    years: candidate.years,
    questionIds: candidate.questionIds,
    review: 'draft' as const,
  };
  const allowed = new Set(
    (candidate.kinds.length ? candidate.kinds : (Object.keys(CLASSES) as TitleKind[])).flatMap(
      (k) => CLASSES[k],
    ),
  );
  const items = new Map<string, WikidataRow & { years: number[] }>();
  for (const row of rows) {
    if (normalizeTitle(row.label) !== candidate.title || !allowed.has(row.class)) continue;
    const seen = items.get(row.item);
    const years = row.year ? [row.year] : [];
    items.set(row.item, seen ? { ...seen, years: [...seen.years, ...years] } : { ...row, years });
  }
  if (items.size === 0) {
    return { ...base, status: 'not_found', notes: ['No work with this title on Wikidata'] };
  }

  let pool = [...items.values()];
  const yearFits = (i: { years: number[] }) =>
    candidate.years.some((y) => i.years.some((w) => Math.abs(w - y) <= 1));
  if (candidate.years.length && pool.some(yearFits)) pool = pool.filter(yearFits);
  pool.sort((a, b) => b.links - a.links);
  const best = pool[0]!;
  const titlesOf = (i: WikidataRow) => ({
    uk: localTitle(i.uk, i.ukwiki),
    pl: localTitle(i.pl, i.plwiki),
  });
  const { uk, pl } = titlesOf(best);

  const notes: string[] = [];
  // A namesake matters only when it is nearly as well known and released under other titles:
  // the novel "The Grapes of Wrath" and its film share theirs.
  const rival = pool.slice(1).find((i) => {
    const t = titlesOf(i);
    return i.links >= best.links * 0.5 && (t.uk.title !== uk.title || t.pl.title !== pl.title);
  });
  if (rival) notes.push('Several works with this title: check which one the questions mean');
  for (const [lang, t] of [
    ['UA', uk],
    ['PL', pl],
  ] as const) {
    if (!t.title)
      notes.push(`No ${lang} title on Wikidata: keep the original or find the release title`);
    else if (t.label && t.article && t.label !== t.article) {
      notes.push(`${lang} label «${t.label}» and Wikipedia article «${t.article}» differ`);
    }
  }
  if (uk.title && /\p{Script=Latin}/u.test(uk.title) && !/\p{Script=Cyrillic}/u.test(uk.title)) {
    notes.push('UA title is in Latin letters: check the release title');
  }
  const year = best.years.length ? Math.min(...best.years) : undefined;
  return {
    ...base,
    status: rival ? 'ambiguous' : 'found',
    notes,
    wikidata: best.item,
    ...(year ? { year } : {}),
    uk,
    pl,
    ...(pool.length > 1
      ? {
          alternatives: pool.slice(1, 4).map((i) => {
            const t = titlesOf(i);
            return {
              wikidata: i.item,
              ...(i.years.length ? { year: Math.min(...i.years) } : {}),
              links: i.links,
              ...(t.uk.title ? { uk: t.uk.title } : {}),
              ...(t.pl.title ? { pl: t.pl.title } : {}),
            };
          }),
        }
      : {}),
  };
}

/**
 * Marks every draft approved except the numbers given (the "#" column of the sheet, 1-based
 * positions in titles.json). Approved entries keep their titles when the lookup reruns.
 */
export function approveTitles(
  entries: readonly TitleEntry[],
  except: readonly number[],
): { entries: TitleEntry[]; approved: number; drafts: number; unknownNumbers: number[] } {
  const keep = new Set(except);
  const result = entries.map((e, i) =>
    keep.has(i + 1) ? e : { ...e, review: 'approved' as const },
  );
  return {
    entries: result,
    approved: result.filter((e) => e.review === 'approved').length,
    drafts: result.filter((e) => e.review === 'draft').length,
    unknownNumbers: except.filter((n) => !Number.isInteger(n) || n < 1 || n > entries.length),
  };
}

const cell = (s: string | undefined) => (s ?? '—').replaceAll('|', '\\|');
const wd = (q?: string) => (q ? `[${q}](https://www.wikidata.org/wiki/${q})` : '—');
const short = (s: string, max = 110) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

/**
 * Review sheet: what needs the owner's eye first, then the titles Wikidata gives consistently.
 * Each section starts with the titles most questions use. `prompts` (question id → English
 * prompt) shows one question per title to check, to tell namesakes apart.
 */
export function titlesSheet(
  entries: readonly TitleEntry[],
  title: string,
  prompts: ReadonlyMap<string, string> = new Map(),
): string {
  const numbered = entries.map((e, i) => ({ ...e, n: i + 1 }));
  const byUse = (a: { questionIds: string[]; title: string }, b: typeof a) =>
    b.questionIds.length - a.questionIds.length || a.title.localeCompare(b.title);
  const pending = numbered.filter((e) => e.review === 'draft');
  const which = pending.filter((e) => e.status === 'ambiguous').sort(byUse);
  const missingTitle = /^No (UA|PL) title/;
  const differ = pending
    .filter((e) => e.status === 'found' && e.notes.some((n) => !missingTitle.test(n)))
    .sort(byUse);
  const partial = pending
    .filter(
      (e) => e.status === 'found' && e.notes.length && e.notes.every((n) => missingTitle.test(n)),
    )
    .sort(byUse);
  const clean = pending.filter((e) => e.status === 'found' && e.notes.length === 0).sort(byUse);
  const missing = pending.filter((e) => e.status === 'not_found').sort(byUse);
  const approved = entries.length - pending.length;

  const whichCell = (e: TitleEntry) => {
    const also = (e.alternatives ?? []).map((a) =>
      `${wd(a.wikidata)} ${a.year ?? ''} ${a.uk ?? '—'} / ${a.pl ?? '—'}`.replace(/\s+/g, ' '),
    );
    const prompt = prompts.get(e.questionIds[0]!);
    return cell(
      [`Also: ${also.join(', ')}`, ...(prompt ? [`Q: ${short(prompt)}`] : [])].join('<br>'),
    );
  };
  type Row = TitleEntry & { n: number };
  const table = (rows: readonly Row[], last?: [string, (e: Row) => string]) => [
    `| # | Original | Year | UA | PL | Wikidata | Questions |${last ? ` ${last[0]} |` : ''}`,
    `| ---: | --- | ---: | --- | --- | --- | ---: |${last ? ' --- |' : ''}`,
    ...rows.map(
      (e) =>
        `| ${e.n} | ${cell(e.title)} | ${e.year ?? '—'} | ${cell(e.uk?.title)} | ${cell(e.pl?.title)} | ${wd(e.wikidata)} | ${e.questionIds.length} |${last ? ` ${last[1](e)} |` : ''}`,
    ),
  ];
  return [
    `# ${title}`,
    '',
    `${entries.length} titles from the questions: ${approved} approved, ${pending.length} awaiting review.`,
    '',
    'UA and PL come from Wikidata: the work’s Ukrainian and Polish labels and the titles of its Ukrainian and Polish Wikipedia articles, which usually follow the release title. Check doubtful ones on Filmweb, IMDb ("Also known as") or kino-teatr.ua. With no title found, the original stays.',
    '',
    'Nothing is used in translations until approved. Send Claude the numbers (#) to fix, with the right title or "keep original"; the rest is approved with `npm run content:approve-titles -- --except <numbers>`.',
    '',
    `## 1. Which work is meant? (${which.length})`,
    '',
    'Several works share the title and have different UA or PL titles. The row shows the best-known one; "Also" lists the others and "Q" one question that uses the title.',
    '',
    ...table(which, ['Others and a question', whichCell]),
    '',
    `## 2. Titles to compare (${differ.length})`,
    '',
    'The Wikidata label and the Wikipedia article give different titles, the UA title is in Latin letters, or the work was found by another English name.',
    '',
    ...table(differ, ['Check', (e) => cell(e.notes.join('; '))]),
    '',
    `## 3. UA or PL title missing (${partial.length})`,
    '',
    'Usually the work was not released there under its own title, and the original stays. Write the release title if you know one.',
    '',
    ...table(partial),
    '',
    `## 4. Consistent (${clean.length})`,
    '',
    ...table(clean),
    '',
    `## 5. Not found on Wikidata (${missing.length})`,
    '',
    'These keep the original title unless you know the Ukrainian or Polish release title. Many are not works at all (names, nicknames) and stay as they are anyway.',
    '',
    ...missing.map((e) => `- #${e.n} ${e.title} (${e.questionIds.length})`),
    '',
  ].join('\n');
}
