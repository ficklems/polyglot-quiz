import { describe, expect, it } from 'vitest';
import type { TitleEntry } from '../src/content/titles';
import {
  checkEntry,
  checkLanguage,
  checkTitles,
  decisionOf,
  looksUkrainian,
  normalizeLocalTitle,
  parseKinoteatr,
} from '../src/content/titles-verify';

const entry = (overrides: Partial<TitleEntry> = {}): TitleEntry => ({
  title: 'Gone with the Wind',
  kinds: ['film'],
  years: [],
  questionIds: ['Q1'],
  status: 'found',
  notes: [],
  wikidata: 'Q2875',
  uk: {},
  pl: {},
  review: 'draft',
  ...overrides,
});

describe('normalizeLocalTitle', () => {
  it('treats case, quotes, apostrophes, dashes, ґ/г and punctuation as the same title', () => {
    expect(normalizeLocalTitle('Форрест Ґамп')).toBe(normalizeLocalTitle('форрест гамп'));
    expect(normalizeLocalTitle('«Сім’янин»')).toBe(normalizeLocalTitle("Сім'янин"));
    expect(normalizeLocalTitle('Остін Паверс: Міжнародна людина-загадка')).toBe(
      normalizeLocalTitle('Остін Паверс. Міжнародна людина—загадка'),
    );
    expect(normalizeLocalTitle('Титанік (фільм, 1997)')).toBe('титанік');
  });

  it('treats Ukrainian у/в, і/та and з/із alternations as the same title', () => {
    expect(normalizeLocalTitle('Утікач', 'uk')).toBe(normalizeLocalTitle('Втікач', 'uk'));
    expect(normalizeLocalTitle('Ліло і Стіч', 'uk')).toBe(
      normalizeLocalTitle('Ліло та Стіч', 'uk'),
    );
    expect(normalizeLocalTitle('В пошуках Форрестера', 'uk')).toBe(
      normalizeLocalTitle('У пошуках Форрестера', 'uk'),
    );
    expect(normalizeLocalTitle('Втікач')).not.toBe(normalizeLocalTitle('Утікач'));
  });

  it('keeps different words different', () => {
    expect(normalizeLocalTitle('Звіяні вітром')).not.toBe(normalizeLocalTitle('Віднесені вітром'));
  });
});

describe('looksUkrainian', () => {
  it('rejects Latin text and titles with Russian-only letters', () => {
    expect(looksUkrainian('Віднесені вітром')).toBe(true);
    expect(looksUkrainian('Унесённые ветром')).toBe(false);
    expect(looksUkrainian('Gone with the Wind')).toBe(false);
  });
});

describe('checkLanguage', () => {
  it('confirms a title two sources agree on, in the Wikipedia spelling', () => {
    const result = checkLanguage(
      { label: 'Звіяні вітром', article: 'Віднесені вітром', imdb: ['Віднесені вітром'] },
      'uk',
    );

    expect(result).toEqual({
      title: 'Віднесені вітром',
      check: 'confirmed',
      agreeing: ['Wikipedia', 'IMDb'],
      accepted: true,
    });
  });

  it('counts kino-teatr.ua for Ukrainian, and ignores Russian IMDb titles', () => {
    const result = checkLanguage(
      { label: 'Кращий стрілець', imdb: ['Лучший стрелок'], kinoteatr: 'Кращий стрілець' },
      'uk',
    );

    expect(result).toMatchObject({ check: 'confirmed', agreeing: ['Wikipedia', 'kino-teatr.ua'] });
  });

  it('ignores kino-teatr.ua for Polish', () => {
    expect(checkLanguage({ kinoteatr: 'Кращий стрілець' }, 'pl').check).toBe('none');
  });

  it('accepts a title only the Wikipedia article gives, but not a label alone', () => {
    expect(checkLanguage({ article: 'Сяйво', label: 'Сяйво' }, 'uk')).toMatchObject({
      check: 'single',
      accepted: true,
    });
    expect(checkLanguage({ label: 'Сяйво' }, 'uk')).toMatchObject({
      check: 'single',
      accepted: false,
    });
    expect(checkLanguage({ imdb: ['Lśnienie'] }, 'pl')).toMatchObject({ accepted: false });
  });

  it('flags sources that disagree', () => {
    const result = checkLanguage({ article: 'Перукарня', imdb: ['Цирульня'] }, 'uk');
    expect(result).toMatchObject({ check: 'conflict', accepted: false, title: 'Перукарня' });
  });

  it('keeps the original when no source has a local title', () => {
    expect(checkLanguage({}, 'uk')).toEqual({ check: 'none', agreeing: [], accepted: true });
  });

  it('does not accept a Ukrainian title in Latin letters', () => {
    const result = checkLanguage({ article: 'Left Behind', label: 'Left Behind' }, 'uk');
    expect(result.accepted).toBe(false);
  });
});

describe('parseKinoteatr', () => {
  it('reads the title from the page heading, without year or site name', () => {
    expect(parseKinoteatr({ h1: 'Кращий стрілець', ogTitle: 'x' })).toBe('Кращий стрілець');
    expect(parseKinoteatr({ ogTitle: 'Кращий стрілець (1986) - Кіно-Театр' })).toBe(
      'Кращий стрілець',
    );
    expect(parseKinoteatr({ error: 'HTTP 404' })).toBeUndefined();
    expect(parseKinoteatr(undefined)).toBeUndefined();
  });
});

describe('checkEntry', () => {
  it('checks a work when sources settle both languages', () => {
    const result = checkEntry(
      entry({
        uk: { article: 'Віднесені вітром', imdb: ['Віднесені вітром'] },
        pl: { article: 'Przeminęło z wiatrem', imdb: ['Przeminęło z wiatrem'] },
      }),
    );

    expect(result).toMatchObject({
      review: 'checked',
      decidedBy: 'sources',
      notes: [],
      uk: { title: 'Віднесені вітром', check: 'confirmed' },
      pl: { title: 'Przeminęło z wiatrem', check: 'confirmed' },
    });
  });

  it('leaves a draft with the reasons when a language is not settled', () => {
    const result = checkEntry(entry({ uk: { label: 'Звіяні вітром' }, pl: {} }));

    expect(result.review).toBe('draft');
    expect(result.decidedBy).toBeUndefined();
    expect(result.notes).toEqual(['UA: only Wikipedia gives a title']);
  });

  it('says when the only Ukrainian title is in Latin letters', () => {
    const result = checkEntry(entry({ uk: { article: 'Left Behind' }, pl: {} }));
    expect(result.notes).toEqual(['UA: title in Latin letters']);
  });

  it('sends namesakes and works found by another name to the reviewer', () => {
    expect(checkEntry(entry({ status: 'ambiguous' })).notes).toEqual([
      'Several works with this title and different UA/PL titles',
    ]);
    expect(checkEntry(entry({ matchedBy: 'alias' })).notes).toEqual([
      'Found by another English name: check the work',
    ]);
  });

  it('sends a work whose year differs from the question to the reviewer', () => {
    const result = checkEntry(
      entry({ years: [1983], year: 2015, uk: { article: 'Канікули' }, pl: { article: 'Wakacje' } }),
    );

    expect(result.review).toBe('draft');
    expect(result.notes).toEqual([
      'The question says 1983, the work matched is from 2015: check the work',
    ]);
  });

  it('keeps the original title of a title not found on Wikidata', () => {
    const result = checkEntry(entry({ status: 'not_found', wikidata: undefined, uk: undefined }));
    expect(result).toMatchObject({ review: 'checked', decidedBy: 'sources' });
    expect(result.uk?.title).toBeUndefined();
  });

  it('applies a decision over the sources, approved or not', () => {
    const draft = entry({ uk: { label: 'Звіяні вітром' } });

    expect(
      checkEntry(draft, { title: draft.title, uk: 'Віднесені вітром', pl: null, by: 'reviewer' }),
    ).toMatchObject({
      review: 'checked',
      decidedBy: 'reviewer',
      uk: { title: 'Віднесені вітром' },
    });
    const approved = checkEntry(draft, {
      title: draft.title,
      uk: null,
      pl: null,
      by: 'owner',
      approved: true,
    });
    expect(approved.review).toBe('approved');
    expect(approved.uk?.title).toBeUndefined();
  });

  it('is repeatable: checking a checked entry gives the same result', () => {
    const once = checkEntry(entry({ uk: { article: 'Сяйво' } }));
    expect(checkEntry(once)).toEqual(once);
  });
});

describe('checkTitles and decisionOf', () => {
  it('matches decisions by title and snapshots a settled entry', () => {
    const [a, b] = checkTitles(
      [entry({ title: 'A' }), entry({ title: 'B', uk: { article: 'Бе' } })],
      [{ title: 'A', uk: 'А', pl: 'A', by: 'reviewer' }],
    );

    expect(a!.decidedBy).toBe('reviewer');
    expect(decisionOf(b!)).toEqual({ title: 'B', uk: 'Бе', pl: null, by: 'sources' });
  });
});
