import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { answerResultSchema, type QuestionRecord } from '@pq/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { isAnswerOnly, withExplanations } from '../src/content/explanations';
import { loadContent } from '../src/content/load-content';
import { answer, buildTestApp, FIXTURE, FIXTURE_DIR, next, startRound } from './helpers';

const recordOf = (id: string) => FIXTURE.questions.find((q) => q.record.id === id)!.record;
const WRITTEN = {
  uk: 'Написане пояснення для history-02 (uk).',
  en: 'Written explanation for history-02 (en).',
  pl: 'Napisane wyjaśnienie dla history-02 (pl).',
};

describe('isAnswerOnly', () => {
  it.each([
    'Correct answer: John Lennon.',
    'The correct answer is 1985',
    'correct answer – Paris',
    'Правильна відповідь: Київ.',
    'Poprawna odpowiedź: Kraków.',
  ])('recognises "%s"', (text) => {
    expect(isAnswerOnly(text)).toBe(true);
  });

  it.each([
    'Mars looks red because of iron oxide dust.',
    'The answer lies in its iron oxide dust.',
    'Відповідь криється в пилу з оксиду заліза.',
    '',
  ])('leaves a real explanation alone: "%s"', (text) => {
    expect(isAnswerOnly(text)).toBe(false);
  });

  it('is false for no explanation at all', () => {
    expect(isAnswerOnly(null)).toBe(false);
    expect(isAnswerOnly(undefined)).toBe(false);
  });
});

describe('withExplanations', () => {
  const base = recordOf('general-01');
  const withText = (text: string): QuestionRecord => ({
    ...base,
    localizations: {
      uk: { ...base.localizations.uk, explanation: text },
      en: { ...base.localizations.en, explanation: text },
      pl: { ...base.localizations.pl, explanation: text },
    },
  });

  it('drops answer-only explanations in every language and says which', () => {
    const result = withExplanations(withText('Correct answer: Jupiter.'));

    expect(result.hidden).toEqual(['uk', 'en', 'pl']);
    expect(result.written).toBe(false);
    for (const lang of ['uk', 'en', 'pl'] as const) {
      expect(result.record.localizations[lang].explanation).toBeNull();
    }
  });

  it('replaces the explanation with the written one, trimmed, even an answer-only one', () => {
    const result = withExplanations(withText('Correct answer: Jupiter.'), {
      ...WRITTEN,
      en: `  ${WRITTEN.en}  `,
    });

    expect(result).toMatchObject({ written: true, hidden: [] });
    expect(result.record.localizations.en.explanation).toBe(WRITTEN.en);
    expect(result.record.localizations.uk.explanation).toBe(WRITTEN.uk);
  });

  it('returns the very same record when nothing changes', () => {
    expect(withExplanations(base).record).toBe(base);
  });

  it('never changes the record it was given', () => {
    const original = withText('Correct answer: Jupiter.');
    withExplanations(original, WRITTEN);

    expect(original.localizations.en.explanation).toBe('Correct answer: Jupiter.');
  });
});

describe('content loader and explanations', () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });

  it('applies the fixture’s written explanation and hides its answer-only one', () => {
    expect(recordOf('history-02').localizations.pl.explanation).toBe(WRITTEN.pl);
    for (const lang of ['uk', 'en', 'pl'] as const) {
      expect(recordOf('history-03').localizations[lang].explanation).toBeNull();
    }
    expect(FIXTURE.report.explanations).toEqual({
      written: 1,
      hiddenAnswerOnly: { uk: 1, en: 1, pl: 1 },
      unknownIds: [],
      invalidRows: [],
    });
  });

  it('reports unknown ids, invalid and repeated rows, and still applies the good ones', () => {
    dir = mkdtempSync(join(tmpdir(), 'pq-explanations-'));
    cpSync(FIXTURE_DIR, dir, { recursive: true });
    const good = {
      id: 'music-02',
      explanation: WRITTEN,
      sources: [{ url: 'https://example.org', kind: 'reference' }],
    };
    writeFileSync(
      join(dir, 'explanations', 'more.jsonl'),
      [
        good,
        { ...good, id: 'NOPE-404' },
        { ...good, id: 'music-03', explanation: { uk: 'Коротко', en: WRITTEN.en } },
        { ...good, id: 'music-02' },
      ]
        .map((row) => JSON.stringify(row))
        .join('\n'),
    );

    const content = loadContent(dir);
    const music02 = content.questions.find((q) => q.record.id === 'music-02')!.record;

    expect(music02.localizations.en.explanation).toBe(WRITTEN.en);
    expect(content.report.explanations.unknownIds).toEqual(['NOPE-404']);
    expect(content.report.explanations.invalidRows.map((r) => [r.file, r.line])).toEqual([
      ['explanations/more.jsonl', 3],
      ['explanations/more.jsonl', 4],
    ]);
    expect(content.report.explanations.invalidRows[1]!.problem).toBe('repeated id music-02');
  });
});

describe('explanations over the API', () => {
  let app: FastifyInstance;
  afterEach(async () => app?.close());

  /** A review round plays exactly these questions, in random order. */
  async function explanationsFor(ids: string[], lang: 'uk' | 'en' | 'pl') {
    app = await buildTestApp();
    const round = await startRound(app, { mode: 'review_mistakes', questionIds: ids, lang });
    const found = new Map<string, string | null>();
    for (const [i, q] of round.questions.entries()) {
      if (i > 0) await next(app, round.roundId);
      const res = await answer(app, round.roundId, { questionId: q.id, optionId: null });
      found.set(q.id, answerResultSchema.parse(res.json()).explanation);
    }
    return found;
  }

  it.each(['uk', 'en', 'pl'] as const)(
    'sends the written explanation and nothing for an answer-only one (%s)',
    async (lang) => {
      const found = await explanationsFor(['history-02', 'history-03'], lang);

      expect(found.get('history-02')).toBe(WRITTEN[lang]);
      expect(found.get('history-03')).toBeNull();
    },
  );
});
