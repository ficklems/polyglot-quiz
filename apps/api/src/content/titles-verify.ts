import { stripQualifier, type LocalTitle, type TitleCheck, type TitleEntry } from './titles';

/**
 * Settles the Ukrainian and Polish title of each work without the owner reading them all:
 * a title is taken when independent sources agree on it, the rest goes to the independent
 * reviewer, and the owner checks random samples (sampling.ts). Sources: Wikipedia (the
 * article title, or the Wikidata label: one source, both are Wikimedia), IMDb titles for
 * Ukraine / Poland, and kino-teatr.ua (Ukrainian only).
 */

/** A decision that outlives a new lookup: the reviewer's, the owner's, or an approved batch. */
export type TitleDecision = {
  title: string;
  /** null: keep the original title. */
  uk: string | null;
  pl: string | null;
  by: 'sources' | 'reviewer' | 'owner';
  /** Set when the owner accepted the batch the title was in (or approved it herself). */
  approved?: true;
  note?: string;
};

/**
 * Differences that do not make another title: case, quotes, apostrophes, dashes, ґ/г,
 * punctuation and, in Ukrainian, the euphonic alternations у/в, і/й/та, з/із/зі
 * («Утікач» = «Втікач», «Ліло і Стіч» = «Ліло та Стіч»).
 */
export function normalizeLocalTitle(s: string, lang?: 'uk' | 'pl'): string {
  const plain = (stripQualifier(s) ?? s)
    .toLowerCase()
    .replace(/[’ʼ`‘]/g, "'")
    .replace(/[«»"„“”]/g, '')
    .replace(/(^|\s)'|'(\s|$)/g, '$1$2')
    .replace(/[–—]/g, '-')
    .replace(/ґ/g, 'г')
    .replace(/[.,:;!?]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (lang !== 'uk') return plain;
  return plain
    .split(' ')
    .map((w) => {
      if (w === 'в' || w === 'у') return 'у';
      if (w === 'й' || w === 'та') return 'і';
      if (w === 'із' || w === 'зі' || w === 'зо') return 'з';
      return w.replace(/^в(?=[бвгджзклмнпрстфхцчшщ])/, 'у');
    })
    .join(' ');
}

/** Russian-only letters: older IMDb titles for Ukraine are often Russian. */
const RUSSIAN = /[ыэъё]/i;
export const looksUkrainian = (s: string) => /\p{Script=Cyrillic}/u.test(s) && !RUSSIAN.test(s);
const hasLatinOnly = (s: string) => /\p{Script=Latin}/u.test(s) && !/\p{Script=Cyrillic}/u.test(s);

/**
 * kino-teatr.ua page title → film title. The page heading is the Ukrainian title; the page
 * <title> adds the year, the original title and the site name after it.
 */
export function parseKinoteatr(page: TitleEntry['kinoteatrPage']): string | undefined {
  const raw = (page?.h1 ?? page?.ogTitle)?.replace(/\s+/g, ' ').trim();
  if (!raw) return undefined;
  const title = raw.split(/\s+[|—–]\s+|\s+-\s+|\s*\(\d{4}/)[0]!.trim();
  return title.length >= 1 ? title : undefined;
}

type Candidate = { display: string; sources: Set<string>; rank: number };

/**
 * One language: groups the titles the sources give by their normalized form and takes the one
 * most sources share. `confirmed` needs two sources; `single` means only one source has a
 * title; `conflict` means sources disagree; `none` means no source has a local title.
 */
export function checkLanguage(
  t: LocalTitle | undefined,
  lang: 'uk' | 'pl',
): { title?: string; check: TitleCheck; agreeing: string[]; accepted: boolean } {
  const offers: [source: string, title: string | undefined, rank: number][] = [
    ['Wikipedia', t?.article, 0],
    ['Wikipedia', t?.label, 1],
    ...(t?.imdb ?? []).map((x): [string, string, number] => ['IMDb', x, 2]),
    ['kino-teatr.ua', lang === 'uk' ? t?.kinoteatr : undefined, 3],
  ];
  const groups = new Map<string, Candidate>();
  const withTitle = new Set<string>();
  for (const [source, raw, rank] of offers) {
    const title = stripQualifier(raw);
    if (!title || (lang === 'uk' && source !== 'Wikipedia' && !looksUkrainian(title))) continue;
    withTitle.add(source);
    const key = normalizeLocalTitle(title, lang);
    const g = groups.get(key) ?? { display: title, sources: new Set<string>(), rank };
    g.sources.add(source);
    if (rank < g.rank) Object.assign(g, { display: title, rank });
    groups.set(key, g);
  }
  if (groups.size === 0) return { check: 'none', agreeing: [], accepted: true };
  const best = [...groups.values()].sort(
    (a, b) => b.sources.size - a.sources.size || a.rank - b.rank,
  )[0]!;
  const agreeing = [...best.sources];
  const latinUk = lang === 'uk' && hasLatinOnly(best.display);
  if (best.sources.size >= 2) {
    return { title: best.display, check: 'confirmed', agreeing, accepted: !latinUk };
  }
  if (withTitle.size === 1) {
    // Wikipedia names an article after the release title; a label alone or one database is weaker.
    const fromArticle =
      !!t?.article &&
      normalizeLocalTitle(t.article, lang) === normalizeLocalTitle(best.display, lang);
    return { title: best.display, check: 'single', agreeing, accepted: fromArticle && !latinUk };
  }
  return { title: best.display, check: 'conflict', agreeing, accepted: false };
}

/**
 * Settles one entry: a decision wins; a title with no Wikidata match keeps its original;
 * a found work is checked when both languages are settled by the sources. Everything else
 * stays a draft with the reasons, for the reviewer.
 */
export function checkEntry(entry: TitleEntry, decision?: TitleDecision): TitleEntry {
  const local = (
    t: LocalTitle | undefined,
    title: string | null | undefined,
    extra: Partial<LocalTitle>,
  ) => {
    const { title: _old, ...rest } = t ?? {};
    void _old;
    return { ...rest, ...extra, ...(title ? { title } : {}) };
  };
  if (decision) {
    return {
      ...entry,
      uk: local(entry.uk, decision.uk, { agreeing: [] }),
      pl: local(entry.pl, decision.pl, { agreeing: [] }),
      notes: decision.note ? [decision.note] : [],
      review: decision.approved ? 'approved' : 'checked',
      decidedBy: decision.by,
    };
  }
  if (entry.status === 'not_found') {
    return {
      ...entry,
      notes: ['No work with this title on Wikidata: the original stays'],
      review: 'checked',
      decidedBy: 'sources',
    };
  }
  const uk = checkLanguage(entry.uk, 'uk');
  const pl = checkLanguage(entry.pl, 'pl');
  const notes: string[] = [];
  if (entry.status === 'ambiguous')
    notes.push('Several works with this title and different UA/PL titles');
  if (entry.matchedBy === 'alias') notes.push('Found by another English name: check the work');
  // A remake or the novel behind a film: the year the question gives decides which work it is.
  if (
    entry.years.length &&
    entry.year &&
    !entry.years.some((y) => Math.abs(y - entry.year!) <= 1)
  ) {
    notes.push(
      `The question says ${entry.years.join('/')}, the work matched is from ${entry.year}: check the work`,
    );
  }
  for (const [lang, c] of [
    ['UA', uk],
    ['PL', pl],
  ] as const) {
    if (c.accepted) continue;
    if (lang === 'UA' && c.title && hasLatinOnly(c.title)) notes.push('UA: title in Latin letters');
    else if (c.check === 'conflict') notes.push(`${lang}: sources disagree`);
    else notes.push(`${lang}: only ${c.agreeing[0]} gives a title`);
  }
  const { review: _r, decidedBy: _d, ...rest } = entry;
  void _r;
  void _d;
  return {
    ...rest,
    uk: local(entry.uk, uk.title, { check: uk.check, agreeing: uk.agreeing }),
    pl: local(entry.pl, pl.title, { check: pl.check, agreeing: pl.agreeing }),
    notes,
    ...(notes.length
      ? { review: 'draft' as const }
      : { review: 'checked' as const, decidedBy: 'sources' as const }),
  };
}

/** Applies the decisions to every entry (by title). */
export function checkTitles(
  entries: readonly TitleEntry[],
  decisions: readonly TitleDecision[],
): TitleEntry[] {
  const byTitle = new Map(decisions.map((d) => [d.title, d]));
  return entries.map((e) => checkEntry(e, byTitle.get(e.title)));
}

/** Snapshot of a settled entry, written when its batch is approved so it survives new lookups. */
export const decisionOf = (e: TitleEntry): TitleDecision => ({
  title: e.title,
  uk: e.uk?.title ?? null,
  pl: e.pl?.title ?? null,
  by: e.decidedBy ?? 'sources',
});
