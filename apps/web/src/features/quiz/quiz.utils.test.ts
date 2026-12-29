import type { AnswerResult } from '@pq/shared';
import { describe, expect, it } from 'vitest';
import {
  answersLayout,
  moveItem,
  optionState,
  optionText,
  orderMarks,
  pairsFrom,
  secondsLeft,
  splitEmoji,
} from './quiz.utils';

describe('secondsLeft', () => {
  const start = 1_000_000;

  it('shows the full limit at the start', () => {
    expect(secondsLeft(start, start, 20)).toBe(20);
  });

  it('rounds up partial seconds', () => {
    expect(secondsLeft(start, start + 100, 20)).toBe(20);
    expect(secondsLeft(start, start + 1000, 20)).toBe(19);
    expect(secondsLeft(start, start + 19_001, 20)).toBe(1);
  });

  it('hits zero exactly at the limit and never goes negative', () => {
    expect(secondsLeft(start, start + 20_000, 20)).toBe(0);
    expect(secondsLeft(start, start + 99_000, 20)).toBe(0);
  });
});

describe('optionState', () => {
  const result = { correctOptionId: 'c' } as AnswerResult;

  it('is idle before the answer is known', () => {
    expect(optionState('a', 'a', null)).toBe('idle');
  });

  it('marks the correct option even when the player picked another one', () => {
    expect(optionState('c', 'a', result)).toBe('correct');
  });

  it('marks the wrong pick and dims the rest', () => {
    expect(optionState('a', 'a', result)).toBe('wrong');
    expect(optionState('b', 'a', result)).toBe('dimmed');
  });

  it('after a time-out only the correct option is highlighted', () => {
    expect(['a', 'b', 'c', 'd'].map((id) => optionState(id as 'a', null, result))).toEqual([
      'dimmed',
      'dimmed',
      'correct',
      'dimmed',
    ]);
  });
});

describe('optionText', () => {
  it('finds an option by id', () => {
    const question = {
      id: 'general-01',
      kind: 'choice' as const,
      format: 'multiple_choice' as const,
      timeLimitSeconds: 20,
      text: 'Q',
      options: [
        { id: 'b' as const, text: 'Bee' },
        { id: 'a' as const, text: 'Ay' },
      ],
    };

    expect(optionText(question as never, 'a')).toBe('Ay');
  });
});

describe('moveItem', () => {
  it('moves an item up or down by one', () => {
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
  });

  it('leaves the list unchanged at the edges', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
  });
});

describe('orderMarks', () => {
  it('marks which positions are right', () => {
    expect(orderMarks(['b', 'a', 'c'], ['a', 'b', 'c'])).toEqual([false, false, true]);
  });
});

describe('pairsFrom', () => {
  it('is null until every left item has a choice', () => {
    expect(pairsFrom(['l1', 'l2'], { l1: 'r2' })).toBeNull();
  });

  it('lists the pairs in left-column order', () => {
    expect(pairsFrom(['l2', 'l1'], { l1: 'r1', l2: 'r2' })).toEqual([
      { leftId: 'l2', rightId: 'r2' },
      { leftId: 'l1', rightId: 'r1' },
    ]);
  });
});

describe('splitEmoji', () => {
  it('separates the emoji clue from the text', () => {
    expect(splitEmoji('Which film is represented by 🚢🧊💔?')).toEqual([
      { text: 'Which film is represented by ', emoji: false },
      { text: '🚢🧊💔', emoji: true },
      { text: '?', emoji: false },
    ]);
  });

  it('keeps a spaced clue in one piece', () => {
    expect(splitEmoji('Which film: ❄️ 👭 ⛄?')).toEqual([
      { text: 'Which film: ', emoji: false },
      { text: '❄️ 👭 ⛄', emoji: true },
      { text: '?', emoji: false },
    ]);
  });

  it('keeps joined emoji together and leaves plain text alone', () => {
    expect(splitEmoji('👩‍🚀 in space')[0]).toEqual({ text: '👩‍🚀', emoji: true });
    expect(splitEmoji('No emoji here')).toEqual([{ text: 'No emoji here', emoji: false }]);
  });
});

describe('answersLayout', () => {
  it('puts two-option formats side by side and years in a grid', () => {
    expect(answersLayout('true_false')).toBe('pair');
    expect(answersLayout('higher_lower')).toBe('pair');
    expect(answersLayout('guess_year')).toBe('grid');
    expect(answersLayout('multiple_choice')).toBe('stack');
  });
});
