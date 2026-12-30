import { describe, expect, it } from 'vitest';
import {
  countByReason,
  EMPTY_BOOK,
  forgetMistakes,
  MAX_MISTAKES_PER_LANGUAGE,
  parseMistakes,
  recordAnswer,
} from './mistakes';

const wrong = { correct: false, timedOut: false };
const skipped = { correct: false, timedOut: true };
const right = { correct: true, timedOut: false };

describe('recordAnswer', () => {
  it('adds a wrong answer as "wrong" and a time-out or skip as "skipped"', () => {
    let book = recordAnswer(EMPTY_BOOK, 'en', 'q1', wrong);
    book = recordAnswer(book, 'en', 'q2', skipped);

    expect(book.en).toEqual([
      { id: 'q1', reason: 'wrong' },
      { id: 'q2', reason: 'skipped' },
    ]);
  });

  it('a right answer resolves the question', () => {
    let book = recordAnswer(EMPTY_BOOK, 'en', 'q1', wrong);
    book = recordAnswer(book, 'en', 'q2', wrong);
    book = recordAnswer(book, 'en', 'q1', right);

    expect(book.en.map((m) => m.id)).toEqual(['q2']);
  });

  it('a right answer to a question that was never missed changes nothing', () => {
    expect(recordAnswer(EMPTY_BOOK, 'en', 'q1', right)).toEqual(EMPTY_BOOK);
  });

  it('missing a question again moves it to the end, with the latest reason', () => {
    let book = recordAnswer(EMPTY_BOOK, 'pl', 'q1', skipped);
    book = recordAnswer(book, 'pl', 'q2', wrong);
    book = recordAnswer(book, 'pl', 'q1', wrong);

    expect(book.pl).toEqual([
      { id: 'q2', reason: 'wrong' },
      { id: 'q1', reason: 'wrong' },
    ]);
  });

  it('keeps each language separate', () => {
    const book = recordAnswer(EMPTY_BOOK, 'uk', 'q1', wrong);

    expect(book.uk).toHaveLength(1);
    expect(book.en).toEqual([]);
    expect(book.pl).toEqual([]);
  });

  it('drops the oldest when the list is full', () => {
    let book = EMPTY_BOOK;
    for (let i = 0; i <= MAX_MISTAKES_PER_LANGUAGE; i++) {
      book = recordAnswer(book, 'en', `q${i}`, wrong);
    }

    expect(book.en).toHaveLength(MAX_MISTAKES_PER_LANGUAGE);
    expect(book.en[0]!.id).toBe('q1');
  });
});

describe('forgetMistakes', () => {
  it('removes only the given questions of that language', () => {
    let book = recordAnswer(EMPTY_BOOK, 'en', 'q1', wrong);
    book = recordAnswer(book, 'en', 'q2', wrong);
    book = recordAnswer(book, 'pl', 'q1', wrong);

    const next = forgetMistakes(book, 'en', ['q1']);

    expect(next.en.map((m) => m.id)).toEqual(['q2']);
    expect(next.pl.map((m) => m.id)).toEqual(['q1']);
  });
});

describe('parseMistakes', () => {
  it('reads back what was stored', () => {
    const book = recordAnswer(EMPTY_BOOK, 'uk', 'q1', skipped);

    expect(parseMistakes(JSON.stringify(book))).toEqual(book);
  });

  it('starts empty when nothing or garbage is stored', () => {
    expect(parseMistakes(null)).toEqual(EMPTY_BOOK);
    expect(parseMistakes('not json')).toEqual(EMPTY_BOOK);
    expect(parseMistakes('[1,2]')).toEqual(EMPTY_BOOK);
  });

  it('drops bad entries and duplicates but keeps the rest', () => {
    const stored = JSON.stringify({
      en: [
        { id: 'q1', reason: 'wrong' },
        { id: 'q1', reason: 'skipped' },
        { id: '', reason: 'wrong' },
        { id: 'q2', reason: 'forgot' },
        'q3',
        { id: 'q4', reason: 'skipped', extra: true },
      ],
      de: [{ id: 'q5', reason: 'wrong' }],
    });

    expect(parseMistakes(stored)).toEqual({
      ...EMPTY_BOOK,
      en: [
        { id: 'q1', reason: 'wrong' },
        { id: 'q4', reason: 'skipped' },
      ],
    });
  });
});

describe('countByReason', () => {
  it('counts wrong and skipped questions', () => {
    let book = recordAnswer(EMPTY_BOOK, 'en', 'q1', wrong);
    book = recordAnswer(book, 'en', 'q2', skipped);
    book = recordAnswer(book, 'en', 'q3', wrong);

    expect(countByReason(book.en)).toEqual({ wrong: 2, skipped: 1 });
  });
});
