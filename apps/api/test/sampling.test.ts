import { describe, expect, it } from 'vitest';
import {
  SAMPLING_PLAN,
  decideSample,
  drawSample,
  nextSampleId,
  seededRandom,
  titleSampleSheet,
  translationSampleSheet,
  type SampleRecord,
} from '../src/content/sampling';
import type { TitleEntry } from '../src/content/titles';

const sample = (overrides: Partial<SampleRecord> = {}): SampleRecord => ({
  id: 'S-001',
  target: 'content/translations/uk/music-001.jsonl',
  kind: 'translations',
  population: 500,
  size: 3,
  acceptMax: 1,
  seed: 42,
  items: ['A', 'B', 'C'],
  createdAt: '2026-12-31',
  ...overrides,
});

describe('the sampling plan', () => {
  it('is the owner’s choice: 25 rows, the batch passes with at most one error', () => {
    expect(SAMPLING_PLAN).toEqual({ size: 25, acceptMax: 1 });
  });
});

describe('seededRandom and drawSample', () => {
  const items = Array.from({ length: 100 }, (_, i) => i);

  it('gives the same numbers for the same seed, in [0, 1)', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const values = Array.from({ length: 50 }, () => a());
    expect(values).toEqual(Array.from({ length: 50 }, () => b()));
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
  });

  it('draws the requested number of distinct items, in the batch order', () => {
    const picked = drawSample(items, 25, 1);

    expect(picked).toHaveLength(25);
    expect(new Set(picked).size).toBe(25);
    expect(picked).toEqual([...picked].sort((a, b) => a - b));
  });

  it('draws the same sample again from its seed, and another one from another seed', () => {
    expect(drawSample(items, 25, 1)).toEqual(drawSample(items, 25, 1));
    expect(drawSample(items, 25, 1)).not.toEqual(drawSample(items, 25, 2));
  });

  it('takes the whole batch when it is smaller than the sample', () => {
    expect(drawSample([3, 1, 2], 25, 9)).toEqual([3, 1, 2]);
  });
});

describe('nextSampleId', () => {
  it('numbers samples from S-001', () => {
    expect(nextSampleId([])).toBe('S-001');
    expect(nextSampleId([sample({ id: 'S-001' }), sample({ id: 'S-009' })])).toBe('S-010');
  });
});

describe('decideSample', () => {
  it('accepts the batch with no more errors than allowed, recording the wrong rows', () => {
    expect(decideSample(sample(), [2], '2027-01-02').result).toEqual({
      errors: ['B'],
      accepted: true,
      decidedAt: '2027-01-02',
    });
    expect(decideSample(sample(), [], '2027-01-02').result?.accepted).toBe(true);
  });

  it('rejects the batch with more errors than allowed', () => {
    expect(decideSample(sample(), [1, 3], '2027-01-02').result).toMatchObject({
      errors: ['A', 'C'],
      accepted: false,
    });
  });

  it('refuses numbers outside the sample and a sample decided before', () => {
    expect(() => decideSample(sample(), [4], 'd')).toThrow('Not in S-001: 4');
    const decided = decideSample(sample(), [], '2027-01-02');
    expect(() => decideSample(decided, [], 'd')).toThrow('already decided on 2027-01-02');
  });
});

describe('sample sheets', () => {
  it('show each translation next to the English and Polish, with the right answer marked', () => {
    const sheet = translationSampleSheet(sample({ items: ['OPEN-1'] }), [
      {
        id: 'OPEN-1',
        category: 'music',
        correctOptionId: 'o1',
        uk: {
          prompt: 'Хто?',
          options: [
            { id: 'o1', text: 'Nena' },
            { id: 'o2', text: 'Poco' },
          ],
        },
        en: {
          prompt: 'Who?',
          options: [
            { id: 'o1', text: 'Nena' },
            { id: 'o2', text: 'Poco' },
          ],
        },
        pl: {
          prompt: 'Kto?',
          options: [
            { id: 'o1', text: 'Nena' },
            { id: 'o2', text: 'Poco' },
          ],
        },
      },
    ]);

    expect(sheet).toContain('# Sample S-001: Ukrainian translations');
    expect(sheet).toContain('3 of 500 checked rows');
    expect(sheet).toContain('## 1. OPEN-1 · music');
    expect(sheet).toContain('- ✅ Nena — EN: Nena · PL: Nena');
    expect(sheet).toContain('- ▫️ Poco — EN: Poco · PL: Poco');
    expect(sheet).toContain('With at most 1 wrong, the whole batch is approved');
  });

  it('show each title with how it was settled and links to check it', () => {
    const entry: TitleEntry = {
      title: 'Top Gun',
      kinds: ['film'],
      years: [],
      questionIds: ['Q1', 'Q2'],
      status: 'found',
      notes: [],
      year: 1986,
      uk: { title: 'Кращий стрілець', agreeing: ['Wikipedia', 'IMDb'] },
      pl: {},
      review: 'checked',
    };

    const sheet = titleSampleSheet(sample({ kind: 'titles', items: ['Top Gun'] }), [
      { entry, links: { imdb: 'https://www.imdb.com/title/tt0092099/' }, prompt: 'Who starred?' },
    ]);

    expect(sheet).toContain('## 1. Top Gun (1986) · 2 questions');
    expect(sheet).toContain('- UA: **Кращий стрілець** (Wikipedia + IMDb)');
    expect(sheet).toContain('- PL: original kept (no local title found)');
    expect(sheet).toContain('- Links: [IMDb](https://www.imdb.com/title/tt0092099/)');
    expect(sheet).toContain('- Question: Who starred?');
  });
});
