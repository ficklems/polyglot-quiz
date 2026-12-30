import { describe, expect, it } from 'vitest';
import { spellingReport, wordsToCheck } from '../src/content/spellcheck';

describe('wordsToCheck', () => {
  it('takes lowercase Cyrillic words, splitting hyphens and keeping apostrophes', () => {
    expect(wordsToCheck('Пісня «Hey Jude» гурту The Beatles — рок-н-рол пам’ять, ой')).toEqual([
      'гурту',
      'рок',
      'рол',
      "пам'ять",
    ]);
  });

  it('skips capitalized words (names) and Latin text', () => {
    expect(wordsToCheck('Моцарт написав Requiem')).toEqual(['написав']);
  });
});

describe('spellingReport', () => {
  it('lists unknown words with their rows, leaving out the allowlist', () => {
    const report = spellingReport(
      [
        { id: 'A', texts: ['хітовий сингл', 'кантрі'] },
        { id: 'B', texts: ['ще один сингл'] },
      ],
      new Set(['сингл', 'кантрі', 'хітовий']),
      new Set(['кантрі']),
    );

    expect(report).toEqual([
      { word: 'сингл', ids: ['A', 'B'] },
      { word: 'хітовий', ids: ['A'] },
    ]);
  });
});
