import { describe, expect, it } from 'vitest';
import {
  avoidGiveaways,
  conflict,
  givesAway,
  textIndex,
  type QuestionTexts,
} from '../src/content/giveaways';
import { FIXTURE } from './helpers';

describe('givesAway', () => {
  it('finds the answer named as a whole phrase in another prompt, in any case', () => {
    expect(givesAway('Eddie Murphy', 'Which character did eddie murphy voice in "Shrek"?')).toBe(
      true,
    );
    expect(givesAway('Ліверпуль', 'Який гурт утворився в місті Ліверпуль?')).toBe(true);
  });

  it('ignores parts of words, short or trivial answers and missing answers', () => {
    expect(givesAway('Cher', 'Who sang with Cheryl Crow?')).toBe(false);
    expect(givesAway('Up', 'Which film came up first?')).toBe(false);
    expect(givesAway('True', 'True or false: the sky is blue.')).toBe(false);
    expect(givesAway('1997', 'Which film won in 1997?')).toBe(false);
    expect(givesAway(undefined, 'Anything')).toBe(false);
  });
});

describe('conflict', () => {
  it('holds when either question answers the other', () => {
    const a: QuestionTexts = { prompt: 'Who voiced Donkey in "Shrek"?', answer: 'Eddie Murphy' };
    const b: QuestionTexts = { prompt: 'Which ogre film featured Eddie Murphy?', answer: 'Shrek' };
    expect(conflict(a, b)).toBe(true);
    expect(conflict(b, a)).toBe(true);
    expect(conflict(a, { prompt: 'Who directed "Jaws"?', answer: 'Steven Spielberg' })).toBe(false);
  });
});

describe('avoidGiveaways', () => {
  const q = (id: string, category = 'film_tv') => ({ id, category });
  const texts: Record<string, QuestionTexts> = {
    a: { prompt: 'Who voiced Donkey?', answer: 'Eddie Murphy' },
    b: {
      prompt: 'Which film starred Eddie Murphy as a cop in Detroit?',
      answer: 'Beverly Hills Cop',
    },
    c: { prompt: 'Who directed "Jaws"?', answer: 'Steven Spielberg' },
    d: { prompt: 'Which band recorded "Help!"?', answer: 'The Beatles' },
    e: { prompt: 'Which film is set on Amity Island?', answer: 'Jaws' },
  };
  const of = (id: string) => texts[id];

  it('swaps a question that the round already answers, keeping order and length', () => {
    const result = avoidGiveaways(
      [q('a'), q('b'), q('c')],
      [q('a'), q('b'), q('c'), q('d', 'music'), q('e')],
      of,
    );

    // b names a's answer: e (same category) replaces it. c then names e's answer ("Jaws"), so
    // the only free question left, d, replaces c.
    expect(result.map((x) => x.id)).toEqual(['a', 'e', 'd']);
  });

  it('prefers a replacement from the same category', () => {
    const result = avoidGiveaways([q('a'), q('b')], [q('a'), q('b'), q('d', 'music'), q('c')], of);
    expect(result.map((x) => x.id)).toEqual(['a', 'c']);
  });

  it('keeps the round unchanged when nothing clashes, and the question when no replacement fits', () => {
    expect(avoidGiveaways([q('a'), q('c')], [q('a'), q('c'), q('d')], of).map((x) => x.id)).toEqual(
      ['a', 'c'],
    );
    expect(avoidGiveaways([q('a'), q('b')], [q('a'), q('b')], of).map((x) => x.id)).toEqual([
      'a',
      'b',
    ]);
  });
});

describe('textIndex', () => {
  it('keeps the prompt and the correct option text of every question in every language', () => {
    const index = textIndex(FIXTURE);
    const record = FIXTURE.questions.find((x) => 'correctOptionId' in x.record.answer)!.record;
    const correct = (record.answer as { correctOptionId: string }).correctOptionId;

    expect(index.get('pl')!.get(record.id)).toEqual({
      prompt: record.localizations.pl.prompt,
      answer: record.localizations.pl.options!.find((o) => o.id === correct)!.text,
    });
  });
});
