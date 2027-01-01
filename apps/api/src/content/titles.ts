import type { QuestionRecord } from '@pq/shared';

/**
 * Phase 7a: official Ukrainian and Polish titles of films, series and books. Questions name
 * these works in English; a translation must use the title the work was released under in
 * Ukraine and Poland (or keep the original), never a literal translation. This module finds
 * the titles in the questions, builds the Wikidata queries and picks the matching work; the
 * titles are then cross-checked against other sources (titles-verify.ts). The network part
 * runs in GitHub Actions (titles-lookup-cli.ts, titles-sources-cli.ts).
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

// Holidays and records quote Christmas films and books (A Christmas Story, The Wedding Singer).
const CATEGORIES = new Set([
  'film_tv',
  'animation',
  'literature',
  'pop_culture',
  'traditions',
  'records',
]);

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

/**
 * A span that reads like a title: short and starting with a capital or digit ("iCarly" too). A
 * quoted span must also hold no sentence and no "I"/"you" (lines of dialogue), unless it is
 * written in title case ("I Dream of Jeannie"); dots of abbreviations ("St. Elsewhere",
 * "Magnum, P.I.") don't end a sentence. An option of a question that asks for a work is a
 * title already ("E.T. the Extra-Terrestrial", "The King and I").
 */
function looksLikeTitle(span: string, option = false): boolean {
  const words = span.split(' ');
  const long = words.filter((w) => w.replace(/\W/g, '').length > 3);
  const titleCase =
    words.length >= 2 && long.length > 0 && long.every((w) => /^[\p{Lu}\p{N}]/u.test(w));
  const prose = span.replace(/\b(St|Mr|Mrs|Ms|Dr|Jr|Sr|Mt|Ft|vs|P\.I|U\.S|D\.C)\.(?=\s)/g, '$1');
  return (
    words.length <= 8 &&
    span.length >= 2 &&
    /^([\p{Lu}\p{N}]|\p{Ll}\p{Lu})/u.test(span) &&
    (option || (!/[.!?]\s/.test(prose) && (titleCase || !/\b(I|you|we|my|your)\b/.test(span))))
  );
}

function kindsIn(context: string): TitleKind[] {
  return KIND_WORDS.filter(([, re]) => re.test(context)).map(([k]) => k);
}

/**
 * The prompt asks for a work, so the options are titles: "Which 1977 sci-fi classic…",
 * "In what movie did…", "…a role in which film". Between the question word and the work only
 * describing words may stand (a year, a name, a genre: "which Disney movie"), so "which
 * President in the film…" or "what instrument did … play" do not count.
 */
const ASKS_FOR_WORK =
  /\b(?:which|what)\s+(?:of\s+(?:these|the\s+following)\s+)?((?:[\w'-]+\s+){0,4}?)(film|movie|musical|series|show|sitcom|cartoon|anime|novel|book|play|classic)s?\b(?:\s+([\w'-]+))?/gi;
const DESCRIBING =
  /^(\d{4}s?|[\p{Lu}][\p{L}'.-]*|animated|tv|television|sci-fi|science|fiction|horror|comedy|historical|classic|cult|silent|live-action|famous|popular|short|feature|war|western|crime|romantic|comic|fantasy|documentary|adventure|action|superhero|teen|holiday|epic|award-winning|oscar-winning|hit|stop-motion|computer-animated|biographical|musical|mystery|thriller|detective|spy|disaster|family|children's|young|adult|graphic|dystopian|satirical)$/u;
const NOT_THE_WORK =
  /\b(actor|actress|character|director|year|song|studio|network|channel|company|award|role|star|villain|hero|city|country|episode|season|decade|genre|composer|author|writer|president|singer|band|artist|comedian|notes?|theme|line|scene|quote|host|producer|franchise|icon|legend)s?\b/i;
/** The first rule (7a): a prompt that starts by asking for a work. Kept so no listed title drops out. */
const STARTS_WITH_WORK =
  /^(which|what)\s+(?:\d{4}\s+)?(?:(animated|tv|television)\s+)?(film|movie|series|show|sitcom|cartoon|novel|book|play)\b/i;
/** Generic comparisons whose options are works when the category is film or animation. */
const COMPARES_WORKS = /^(which (came|was released) (first|earlier)|order from earliest)/i;
const SCREEN = new Set(['film_tv', 'animation']);
const OPTION_TYPES = new Set(['multiple_choice', 'emoji', 'order', 'higher_lower']);

function asksForWork(record: QuestionRecord, prompt: string): TitleKind[] | undefined {
  if (!OPTION_TYPES.has(record.type)) return undefined;
  const starts = STARTS_WITH_WORK.exec(prompt);
  if (starts && record.type === 'multiple_choice') return kindsIn(starts[0]);
  for (const m of prompt.matchAll(ASKS_FOR_WORK)) {
    const gap = m[1]!.trim().split(/\s+/).filter(Boolean);
    const kind = m[2]!.toLowerCase();
    // "Which play" is a work; "what instrument did she play" is not. "Classic" is a noun only
    // after a description ("sci-fi classic"), not in "what classic line".
    if (kind === 'play' && gap.length > 0) continue;
    if (kind === 'classic' && gap.length === 0) continue;
    // "Which movie star", "which action film character": the answer is not the work.
    if (m[3] && NOT_THE_WORK.test(m[3])) continue;
    if (gap.every((w) => DESCRIBING.test(w)) && !NOT_THE_WORK.test(m[1]!)) return kindsIn(m[0]);
  }
  if (SCREEN.has(record.category) && COMPARES_WORKS.test(prompt)) return [];
  return undefined;
}

/** Titles the English prompts quote, plus options when the prompt asks for a film, show or book. */
export function titleCandidates(records: readonly QuestionRecord[]): TitleCandidate[] {
  const byTitle = new Map<string, TitleCandidate>();
  const add = (title: string, kinds: TitleKind[], years: number[], id: string, option = false) => {
    const key = normalizeTitle(title);
    if (!looksLikeTitle(key, option)) return;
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
      // Without a word like "film" or "novel" only literature and screen categories count, and
      // pop culture when the Polish keeps the same quoted name (a title; catchphrases get
      // translated).
      if (
        kinds.length === 0 &&
        record.category === 'pop_culture' &&
        !quotedInPolish(record, m[1]!)
      ) {
        continue;
      }
      const years = [...before.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)].map((y) => Number(y[1]));
      add(m[1]!, kinds, years, record.id);
    }
    const kinds = asksForWork(record, prompt);
    if (kinds) {
      for (const option of record.localizations.en.options ?? []) {
        if (!/^\d+$/.test(option.text)) add(option.text, kinds, [], record.id, true);
      }
    }
  }
  return [...byTitle.values()].sort((a, b) => a.title.localeCompare(b.title));
}

function quotedInPolish(record: QuestionRecord, span: string): boolean {
  const pl = record.localizations.pl?.prompt ?? '';
  return [...pl.matchAll(/["“„«]([^"“”»]{2,80})["”»]/g)].some((m) => m[1]!.trim() === span.trim());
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

/** Identifiers of the work on other sites: IMDb (P345), kino-teatr.ua (P5311), Filmweb (P5032). */
export type WorkIds = { imdb?: string; kinoteatr?: string; filmweb?: string };

/** One query for a batch of English titles; `alias` matches alternative labels instead. */
export function titlesQuery(titles: readonly string[], alias = false): string {
  const classes = [...new Set(Object.values(CLASSES).flat())].map((q) => `wd:${q}`).join(' ');
  return `SELECT ?label ?item ?class ?year ?links ?uk ?pl ?ukwiki ?plwiki ?imdb ?kinoteatr ?filmweb WHERE {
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
  OPTIONAL { ?item wdt:P345 ?imdb . }
  OPTIONAL { ?item wdt:P5311 ?kinoteatr . }
  OPTIONAL { ?item wdt:P5032 ?filmweb . }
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
} & WorkIds;

type Binding = Record<string, { value: string } | undefined>;

/** SPARQL JSON results → plain rows (ids without the entity URL prefix). */
export function parseResults(json: { results: { bindings: Binding[] } }): WikidataRow[] {
  const id = (url?: string) => url?.replace('http://www.wikidata.org/entity/', '');
  const optional = ['uk', 'pl', 'ukwiki', 'plwiki', 'imdb', 'kinoteatr', 'filmweb'] as const;
  return json.results.bindings.map((b) => ({
    label: b.label!.value,
    item: id(b.item!.value)!,
    class: id(b.class!.value)!,
    ...(b.year ? { year: Number(b.year.value) } : {}),
    links: Number(b.links?.value ?? 0),
    ...Object.fromEntries(optional.filter((k) => b[k]).map((k) => [k, b[k]!.value])),
  }));
}

/** How a local title was settled (titles-verify.ts). */
export type TitleCheck = 'confirmed' | 'single' | 'conflict' | 'none';

export type LocalTitle = {
  /** The title to use, or undefined: keep the original. Set by the check step. */
  title?: string;
  /** Wikidata label and Wikipedia article title (without "(film, 1997)"), when they exist. */
  label?: string;
  article?: string;
  /** IMDb titles for Ukraine / Poland (titles-sources-cli.ts). */
  imdb?: string[];
  /** Title on kino-teatr.ua (Ukrainian only). */
  kinoteatr?: string;
  check?: TitleCheck;
  /** Sources that agree on `title`. */
  agreeing?: string[];
};

export type TitleEntry = {
  title: string;
  kinds: TitleKind[];
  years: number[];
  questionIds: string[];
  status: 'found' | 'ambiguous' | 'not_found';
  /** Found through an alternative English name: the work itself needs a check. */
  matchedBy?: 'alias';
  /** Why the entry is not settled yet, or how it was. */
  notes: string[];
  wikidata?: string;
  year?: number;
  ids?: WorkIds;
  uk?: LocalTitle;
  pl?: LocalTitle;
  alternatives?: { wikidata: string; year?: number; links: number; uk?: string; pl?: string }[];
  /** Raw page data the kino-teatr.ua title is read from, kept so parsing can change offline. */
  kinoteatrPage?: { h1?: string; ogTitle?: string; error?: string };
  /**
   * draft: not settled; checked: settled by agreeing sources or the independent reviewer;
   * approved: in a batch the owner accepted after checking a random sample.
   */
  review: 'draft' | 'checked' | 'approved';
  decidedBy?: 'sources' | 'reviewer' | 'owner';
};

/** "Титанік (фільм, 1997)" → "Титанік": labels and articles both carry such qualifiers. */
export const stripQualifier = (title?: string) => title?.replace(/\s*\([^)]*\)\s*$/, '').trim();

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
 * articles). When another item is nearly as well known and released under other titles, the
 * entry is ambiguous and goes to the reviewer.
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

  // A namesake matters only when it is nearly as well known and released under other titles:
  // the novel "The Grapes of Wrath" and its film share theirs.
  const rival = pool.slice(1).find((i) => {
    const t = titlesOf(i);
    return i.links >= best.links * 0.5 && (t.uk.title !== uk.title || t.pl.title !== pl.title);
  });
  const year = best.years.length ? Math.min(...best.years) : undefined;
  const ids: WorkIds = {
    ...(best.imdb ? { imdb: best.imdb } : {}),
    ...(best.kinoteatr ? { kinoteatr: best.kinoteatr } : {}),
    ...(best.filmweb ? { filmweb: best.filmweb } : {}),
  };
  return {
    ...base,
    status: rival ? 'ambiguous' : 'found',
    notes: rival ? ['Several works with this title and different UA/PL titles'] : [],
    wikidata: best.item,
    ...(year ? { year } : {}),
    ...(Object.keys(ids).length ? { ids } : {}),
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

export const workLinks = (e: Pick<TitleEntry, 'wikidata' | 'ids'>, filmwebFormat?: string) => ({
  ...(e.wikidata ? { wikidata: `https://www.wikidata.org/wiki/${e.wikidata}` } : {}),
  ...(e.ids?.imdb ? { imdb: `https://www.imdb.com/title/${e.ids.imdb}/` } : {}),
  ...(e.ids?.kinoteatr
    ? { kinoteatr: `https://kino-teatr.ua/uk/main/film/film_id/${e.ids.kinoteatr}.phtml` }
    : {}),
  ...(e.ids?.filmweb && filmwebFormat
    ? { filmweb: filmwebFormat.replace('$1', e.ids.filmweb) }
    : {}),
});

const cell = (s: string | undefined) => (s ?? '—').replaceAll('|', '\\|');
const wd = (q?: string) => (q ? `[${q}](https://www.wikidata.org/wiki/${q})` : '—');

const how = (e: TitleEntry) => {
  if (e.decidedBy && e.decidedBy !== 'sources') return e.decidedBy;
  const part = (lang: string, t?: LocalTitle) =>
    !t?.title ? `${lang}: original` : `${lang}: ${(t.agreeing ?? []).join(' + ') || t.check}`;
  return `${part('UA', e.uk)}; ${part('PL', e.pl)}`;
};

/**
 * Status sheet of all titles: what still needs a decision, then what agreeing sources or the
 * reviewer settled, then what the owner's accepted samples approved. The owner does not read
 * it all: she checks random samples (sampling.ts); this sheet is for looking things up.
 */
export function titlesSheet(entries: readonly TitleEntry[], title: string): string {
  const numbered = entries.map((e, i) => ({ ...e, n: i + 1 }));
  type Row = (typeof numbered)[number];
  const byUse = (a: Row, b: Row) =>
    b.questionIds.length - a.questionIds.length || a.title.localeCompare(b.title);
  const draft = numbered.filter((e) => e.review === 'draft').sort(byUse);
  const settled = numbered
    .filter((e) => e.review !== 'draft' && e.status !== 'not_found')
    .sort(byUse);
  const original = numbered.filter((e) => e.review !== 'draft' && e.status === 'not_found');
  const count = (r: TitleEntry['review']) => entries.filter((e) => e.review === r).length;
  const table = (rows: readonly Row[], last: [string, (e: Row) => string]) => [
    `| # | Original | Year | UA | PL | Wikidata | Questions | ${last[0]} |`,
    '| ---: | --- | ---: | --- | --- | --- | ---: | --- |',
    ...rows.map(
      (e) =>
        `| ${e.n} | ${cell(e.title)} | ${e.year ?? '—'} | ${cell(e.uk?.title)} | ${cell(e.pl?.title)} | ${wd(e.wikidata)} | ${e.questionIds.length} | ${cell(last[1](e))} |`,
    ),
  ];
  return [
    `# ${title}`,
    '',
    `${entries.length} titles from the questions: ${count('approved')} approved, ${count('checked')} checked, ${count('draft')} awaiting a decision.`,
    '',
    'A title is **checked** when at least two independent sources agree on it (Ukrainian or Polish Wikipedia / Wikidata, IMDb titles for Ukraine or Poland, kino-teatr.ua), when only the Wikipedia article gives one, when no source has a local title (the original stays), or when the independent reviewer settled it. It is **approved** once the owner accepts its batch after checking a random sample. Translations use approved titles only.',
    '',
    `## Awaiting a decision (${draft.length})`,
    '',
    ...table(draft, ['Why', (e) => e.notes.join('; ')]),
    '',
    `## Checked or approved (${settled.length})`,
    '',
    ...table(settled, ['How', (e) => `${how(e)}${e.review === 'approved' ? ' · approved' : ''}`]),
    '',
    `## Not on Wikidata: original kept (${original.length})`,
    '',
    'Many are not works at all (names, nicknames).',
    '',
    ...original.map((e) => `- #${e.n} ${e.title} (${e.questionIds.length})`),
    '',
  ].join('\n');
}
