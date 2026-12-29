import { describe, expect, it } from 'vitest';
import { createRng } from '../src/lib/random';
import {
  grade,
  kindOf,
  playerQuestion,
  presentation,
  timeLimitOf,
  type Payload,
} from '../src/routes/rounds/formats';

const loc = (lang: string) => ({
  prompt: `Order (${lang})`,
  options: [
    { id: 'o1', text: `A ${lang}` },
    { id: 'o2', text: `B ${lang}` },
    { id: 'o3', text: `C ${lang}` },
  ],
});
const orderQ: Payload = {
  localizations: { uk: loc('uk'), en: loc('en'), pl: loc('pl') },
  answer: { orderedOptionIds: ['o2', 'o3', 'o1'] },
};
const mloc = (lang: string) => ({
  prompt: `Match (${lang})`,
  leftItems: [
    { id: 'l1', text: `ABBA ${lang}` },
    { id: 'l2', text: `Queen ${lang}` },
  ],
  rightItems: [
    { id: 'r1', text: `Mamma Mia ${lang}` },
    { id: 'r2', text: `Bohemian Rhapsody ${lang}` },
  ],
});
const matchQ: Payload = {
  localizations: { uk: mloc('uk'), en: mloc('en'), pl: mloc('pl') },
  answer: {
    pairs: [
      { leftId: 'l1', rightId: 'r1' },
      { leftId: 'l2', rightId: 'r2' },
    ],
  },
};
const choiceQ: Payload = {
  localizations: { uk: loc('uk'), en: loc('en'), pl: loc('pl') },
  answer: { correctOptionId: 'o2' },
};

describe('kinds and time limits', () => {
  it('maps content types to how they are answered, with more time for sorting and matching', () => {
    expect(kindOf('guess_year')).toBe('choice');
    expect(kindOf('order')).toBe('order');
    expect(kindOf('matching')).toBe('matching');
    expect(timeLimitOf('multiple_choice')).toBe(20);
    expect(timeLimitOf('order')).toBe(40);
  });
});

describe('presentation', () => {
  it('never shows an order question already solved', () => {
    for (let seed = 0; seed < 300; seed++) {
      expect(presentation('order', orderQ, createRng(seed))).not.toEqual(['o2', 'o3', 'o1']);
    }
  });

  it('shuffles both matching columns, keeping every item', () => {
    const shown = presentation('matching', matchQ, createRng(3)) as {
      left: string[];
      right: string[];
    };

    expect([...shown.left].sort()).toEqual(['l1', 'l2']);
    expect([...shown.right].sort()).toEqual(['r1', 'r2']);
  });

  it('builds the player question in the round language, without the answer', () => {
    const q = playerQuestion('Q-1', 'matching', matchQ, 'pl', {
      left: ['l2', 'l1'],
      right: ['r1', 'r2'],
    });

    expect(q).toEqual({
      id: 'Q-1',
      format: 'matching',
      kind: 'matching',
      text: 'Match (pl)',
      timeLimitSeconds: 40,
      left: [
        { id: 'l2', text: 'Queen pl' },
        { id: 'l1', text: 'ABBA pl' },
      ],
      right: [
        { id: 'r1', text: 'Mamma Mia pl' },
        { id: 'r2', text: 'Bohemian Rhapsody pl' },
      ],
    });
    expect(JSON.stringify(q)).not.toContain('pairs');
  });
});

describe('grading an order', () => {
  const shown = ['o1', 'o2', 'o3'];

  it('accepts the exact order and reveals it', () => {
    const g = grade('order', orderQ, shown, { questionId: 'Q', order: ['o2', 'o3', 'o1'] });

    expect(g).toMatchObject({
      correct: true,
      correctOrder: ['o2', 'o3', 'o1'],
      correctOptionId: null,
    });
  });

  it('marks any other order wrong (no partial credit)', () => {
    expect(
      grade('order', orderQ, shown, { questionId: 'Q', order: ['o2', 'o1', 'o3'] }).correct,
    ).toBe(false);
  });

  it.each([
    ['a missing option', ['o2', 'o3']],
    ['a repeated option', ['o2', 'o2', 'o1']],
    ['an option that was not shown', ['o2', 'o3', 'o4']],
  ])('rejects %s with 400', (_name, order) => {
    expect(() => grade('order', orderQ, shown, { questionId: 'Q', order })).toThrow(
      expect.objectContaining({ statusCode: 400 }),
    );
  });
});

describe('grading a matching', () => {
  const shown = { left: ['l1', 'l2'], right: ['r2', 'r1'] };

  it('accepts all pairs right, in any order of rows', () => {
    const g = grade('matching', matchQ, shown, {
      questionId: 'Q',
      pairs: [
        { leftId: 'l2', rightId: 'r2' },
        { leftId: 'l1', rightId: 'r1' },
      ],
    });

    expect(g.correct).toBe(true);
    expect(g.correctPairs).toHaveLength(2);
  });

  it('marks one wrong pair as a wrong answer', () => {
    const g = grade('matching', matchQ, shown, {
      questionId: 'Q',
      pairs: [
        { leftId: 'l1', rightId: 'r2' },
        { leftId: 'l2', rightId: 'r1' },
      ],
    });

    expect(g.correct).toBe(false);
  });

  it('rejects an incomplete matching or a left item twice with 400', () => {
    const one = [{ leftId: 'l1', rightId: 'r1' }];
    const twice = [
      { leftId: 'l1', rightId: 'r1' },
      { leftId: 'l1', rightId: 'r2' },
    ];

    for (const pairs of [one, twice]) {
      expect(() => grade('matching', matchQ, shown, { questionId: 'Q', pairs })).toThrow(
        expect.objectContaining({ statusCode: 400 }),
      );
    }
  });
});

describe('answer shape must fit the kind', () => {
  it('rejects an optionId for an order question and an order for a choice', () => {
    expect(() =>
      grade('order', orderQ, ['o1', 'o2', 'o3'], { questionId: 'Q', optionId: 'o1' }),
    ).toThrow(expect.objectContaining({ statusCode: 400 }));
    expect(() =>
      grade('multiple_choice', choiceQ, ['o1', 'o2', 'o3'], {
        questionId: 'Q',
        order: ['o1', 'o2', 'o3'],
      }),
    ).toThrow(expect.objectContaining({ statusCode: 400 }));
  });

  it('treats optionId null as a time-out for every kind, revealing the answer', () => {
    const g = grade(
      'matching',
      matchQ,
      { left: ['l1', 'l2'], right: ['r1', 'r2'] },
      {
        questionId: 'Q',
        optionId: null,
      },
    );

    expect(g).toMatchObject({ correct: false, stored: null });
    expect(g.correctPairs).toHaveLength(2);
  });
});

describe('map questions', () => {
  const geoQ: Payload = {
    localizations: {
      uk: {
        prompt: 'Знайди: Париж',
        options: [
          { id: 'o1', text: 'Париж' },
          { id: 'o2', text: 'Рим' },
        ],
      },
      en: {
        prompt: 'Find: Paris',
        options: [
          { id: 'o1', text: 'Paris' },
          { id: 'o2', text: 'Rome' },
        ],
      },
      pl: {
        prompt: 'Znajdź: Paryż',
        options: [
          { id: 'o1', text: 'Paryż' },
          { id: 'o2', text: 'Rzym' },
        ],
      },
    },
    answer: { correctOptionId: 'o1' },
    geo: {
      mode: 'map_pins',
      points: [
        { optionId: 'o1', lat: 48.8566, lon: 2.3522 },
        { optionId: 'o2', lat: 41.9028, lon: 12.4964 },
      ],
    },
  };

  it('serves pins with coordinates and no place names', () => {
    const q = playerQuestion('Q-M', 'guess_location', geoQ, 'en', ['o2', 'o1']);

    expect(q).toEqual({
      id: 'Q-M',
      format: 'guess_location',
      kind: 'map',
      text: 'Find: Paris',
      timeLimitSeconds: 20,
      pins: [
        { id: 'o2', lat: 41.9028, lon: 12.4964 },
        { id: 'o1', lat: 48.8566, lon: 2.3522 },
      ],
    });
    expect(JSON.stringify(q)).not.toContain('Rome');
    expect(JSON.stringify(q)).not.toContain('"text":"Paris"');
  });

  it('stays a text choice when pins are missing or incomplete', () => {
    const textClues = { ...geoQ, geo: { mode: 'text_clues' } };
    const partial = {
      ...geoQ,
      geo: { mode: 'map_pins', points: [{ optionId: 'o1', lat: 1, lon: 2 }] },
    };

    expect(kindOf('guess_location', textClues)).toBe('choice');
    expect(kindOf('guess_location', partial)).toBe('choice');
    expect(kindOf('guess_location', geoQ)).toBe('map');
  });

  it('is graded by the picked pin id', () => {
    const shown = ['o2', 'o1'];

    expect(grade('guess_location', geoQ, shown, { questionId: 'Q', optionId: 'o1' }).correct).toBe(
      true,
    );
    expect(grade('guess_location', geoQ, shown, { questionId: 'Q', optionId: 'o2' }).correct).toBe(
      false,
    );
  });
});
