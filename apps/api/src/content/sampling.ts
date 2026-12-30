/**
 * Acceptance sampling (owner's decision, 2026-12-31): the owner does not read every translation
 * or title. Rows that passed the automated checks and the independent reviewer are `checked`;
 * she checks a random sample of a batch, and the batch is approved when the sample has at most
 * `acceptMax` errors (a single sampling plan, like AQL inspection: n = 25, Ac = 1, Re = 2).
 * A rejected batch goes back for fixes and a new sample.
 */

import type { LocalTitle, TitleEntry } from './titles';

export const SAMPLING_PLAN = { size: 25, acceptMax: 1 } as const;

export type SampleKind = 'translations' | 'titles' | 'edits';

export type SampleRecord = {
  /** S-001, S-002 … */
  id: string;
  /** Repository path of the batch: a translations file or content/titles/titles.json. */
  target: string;
  kind: SampleKind;
  /** How many checked rows the sample was drawn from. */
  population: number;
  size: number;
  acceptMax: number;
  seed: number;
  /** Row ids (translations) or titles, in sheet order. */
  items: string[];
  createdAt: string;
  result?: { errors: string[]; accepted: boolean; decidedAt: string };
};

/** mulberry32: a small seeded generator, so a sample can be drawn again from its seed. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Simple random sample without replacement, kept in the batch's own order. */
export function drawSample<T>(items: readonly T[], size: number, seed: number): T[] {
  const random = seededRandom(seed);
  const indexes = items.map((_, i) => i);
  const n = Math.min(size, items.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (indexes.length - i));
    [indexes[i], indexes[j]] = [indexes[j]!, indexes[i]!];
  }
  return indexes
    .slice(0, n)
    .sort((a, b) => a - b)
    .map((i) => items[i]!);
}

export function nextSampleId(log: readonly SampleRecord[]): string {
  const last = Math.max(0, ...log.map((s) => Number(s.id.slice(2))));
  return `S-${String(last + 1).padStart(3, '0')}`;
}

/** The owner's verdict on a sample, by sheet numbers (1-based) of the rows she found wrong. */
export function decideSample(
  sample: SampleRecord,
  errorNumbers: readonly number[],
  date: string,
): SampleRecord {
  if (sample.result)
    throw new Error(`${sample.id} was already decided on ${sample.result.decidedAt}`);
  const bad = errorNumbers.filter((n) => !Number.isInteger(n) || n < 1 || n > sample.items.length);
  if (bad.length) throw new Error(`Not in ${sample.id}: ${bad.join(', ')}`);
  const errors = [...new Set(errorNumbers)].map((n) => sample.items[n - 1]!);
  return {
    ...sample,
    result: { errors, accepted: errors.length <= sample.acceptMax, decidedAt: date },
  };
}

type Side = { prompt: string; options: { id: string; text: string }[] };
export type TranslationSampleItem = {
  id: string;
  category: string;
  correctOptionId?: string;
  uk: Side;
  en: Side;
  pl: Side;
};

const header = (sample: SampleRecord, what: string) => [
  `# Sample ${sample.id}: ${what}`,
  '',
  `${sample.size} of ${sample.population} checked rows of \`${sample.target}\`, drawn at random (seed ${sample.seed}) on ${sample.createdAt}.`,
  '',
  `**What to do:** read each row and note the numbers of the wrong ones. With at most ${sample.acceptMax} wrong, the whole batch is approved; with more, it goes back for fixes and a new sample. Send Claude the numbers (or "0 errors").`,
  '',
];

/** Sheet for a translations sample: the Ukrainian first, English and Polish to compare. */
export function translationSampleSheet(
  sample: SampleRecord,
  items: readonly TranslationSampleItem[],
): string {
  const block = (item: TranslationSampleItem, n: number) => {
    const text = (side: Side, id: string) => side.options.find((o) => o.id === id)?.text ?? '—';
    return [
      `## ${n}. ${item.id} · ${item.category}`,
      '',
      `**UA:** ${item.uk.prompt}`,
      '',
      ...item.uk.options.map(
        (o) =>
          `- ${o.id === item.correctOptionId ? '✅' : '▫️'} ${o.text} — EN: ${text(item.en, o.id)} · PL: ${text(item.pl, o.id)}`,
      ),
      '',
      `**EN:** ${item.en.prompt}`,
      '',
      `**PL:** ${item.pl.prompt}`,
      '',
    ];
  };
  return [
    ...header(sample, 'Ukrainian translations'),
    'Check the Ukrainian: same meaning as the English, names of bands, songs and albums kept in the original, natural Ukrainian, no hint at the answer. ✅ marks the right answer.',
    '',
    ...items.flatMap((item, i) => block(item, i + 1)),
  ].join('\n');
}

export type TitleSampleItem = {
  entry: TitleEntry;
  links: Record<string, string>;
  prompt?: string;
};

/** Sheet for a titles sample: the chosen UA/PL titles, how they were settled, and links to check. */
export function titleSampleSheet(sample: SampleRecord, items: readonly TitleSampleItem[]): string {
  const local = (lang: string, t?: LocalTitle) =>
    t?.title
      ? `- ${lang}: **${t.title}** (${(t.agreeing ?? []).join(' + ') || 'reviewer'})`
      : `- ${lang}: original kept (no local title found)`;
  const names: Record<string, string> = {
    wikidata: 'Wikidata',
    imdb: 'IMDb',
    kinoteatr: 'kino-teatr.ua',
    filmweb: 'Filmweb',
  };
  return [
    ...header(sample, 'film, series and book titles'),
    'Check that the Ukrainian and Polish titles are the ones the work was released or published under (Ukrainian or Polish Wikipedia, kino-teatr.ua, Filmweb, IMDb "Also known as"), and that it is the work the question means.',
    '',
    ...items.flatMap(({ entry, links, prompt }, i) => [
      `## ${i + 1}. ${entry.title}${entry.year ? ` (${entry.year})` : ''} · ${entry.questionIds.length} question${entry.questionIds.length === 1 ? '' : 's'}`,
      '',
      local('UA', entry.uk),
      local('PL', entry.pl),
      `- Links: ${
        Object.entries(links)
          .map(([k, url]) => `[${names[k] ?? k}](${url})`)
          .join(' · ') || '—'
      }`,
      ...(prompt ? [`- Question: ${prompt}`] : []),
      '',
    ]),
  ].join('\n');
}

export type EditSampleItem = {
  id: string;
  category: string;
  changes: { field: string; before: string; after: string; en?: string }[];
};

/** Sheet for a sample of text edits (content/edits/<lang>/): each changed field before and after. */
export function editSampleSheet(sample: SampleRecord, items: readonly EditSampleItem[]): string {
  return [
    ...header(sample, 'text edits'),
    'Each row shows the text served now and the edited text. Check that only what the edit is for changed (e.g. people’s names written in Ukrainian, declined correctly) and that nothing else in the meaning moved.',
    '',
    ...items.flatMap((item, i) => [
      `## ${i + 1}. ${item.id} · ${item.category}`,
      '',
      ...item.changes.flatMap((c) => [
        `- **${c.field}**`,
        `  - now: ${c.before}`,
        `  - edited: ${c.after}`,
        ...(c.en ? [`  - EN: ${c.en}`] : []),
      ]),
      '',
    ]),
  ].join('\n');
}
