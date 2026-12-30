import type { QuestionRecord } from '@pq/shared';
import { describe, expect, it } from 'vitest';
import { recordsWithWrittenExplanations, reviewSheet } from '../src/content/review-sheet';
import { FIXTURE } from './helpers';

const byType = (type: string) =>
  FIXTURE.questions.map((q) => q.record).find((r) => r.type === type)!;

describe('reviewSheet', () => {
  it('shows every language side by side and marks the right option', () => {
    const record = byType('multiple_choice');
    const sheet = reviewSheet([record], 'Sheet');
    const correct = record.answer as { correctOptionId: string };

    expect(sheet).toContain('| | UA | EN | PL |');
    for (const lang of ['uk', 'en', 'pl'] as const) {
      const text = record.localizations[lang].options!.find(
        (o) => o.id === correct.correctOptionId,
      )!;
      expect(sheet).toContain(`✅ **${text.text}**`);
      expect(sheet).toContain(record.localizations[lang].prompt);
    }
  });

  it('shows the right pairs of a matching question and the right order of an order question', () => {
    const matching = byType('matching');
    const order = byType('order');
    const sheet = reviewSheet([matching, order], 'Sheet');
    const en = matching.localizations.en;
    const [pair] = (matching.answer as { pairs: { leftId: string; rightId: string }[] }).pairs;
    const left = en.leftItems!.find((i) => i.id === pair!.leftId)!.text;
    const right = en.rightItems!.find((i) => i.id === pair!.rightId)!.text;
    const [first] = (order.answer as { orderedOptionIds: string[] }).orderedOptionIds;

    expect(sheet).toContain(`${left} → ${right}`);
    expect(sheet).toContain(
      `1. ${order.localizations.en.options!.find((o) => o.id === first)!.text}`,
    );
  });

  it('links the sources, adds a checklist per question and keeps the table intact', () => {
    const base = byType('multiple_choice');
    const record: QuestionRecord = {
      ...base,
      sources: [{ url: 'https://example.org/a', kind: 'reference' }],
      localizations: {
        ...base.localizations,
        en: { ...base.localizations.en, prompt: 'Is A | B a pipe?' },
      },
    };
    const sheet = reviewSheet([record], 'Sheet');

    expect(sheet).toContain('Sources: [1](https://example.org/a)');
    expect(sheet).toContain('- [ ] Facts\n- [ ] UA text\n- [ ] EN text\n- [ ] PL text');
    expect(sheet).toContain('Is A \\| B a pipe?');
    expect(sheet.startsWith('# Sheet\n\n1 questions.')).toBe(true);
  });
});

describe('recordsWithWrittenExplanations', () => {
  it('puts the written text and its sources on the question it belongs to', () => {
    const records = FIXTURE.questions.map((q) => q.record);
    const [record] = recordsWithWrittenExplanations(
      [
        {
          id: 'general-01',
          explanation: {
            uk: 'Пояснення укр.',
            en: 'English explanation.',
            pl: 'Polskie wyjaśnienie.',
          },
          sources: [{ url: 'https://example.org/x', kind: 'reference' }],
        },
      ],
      records,
    );

    expect(record!.id).toBe('general-01');
    expect(record!.localizations.pl.explanation).toBe('Polskie wyjaśnienie.');
    expect(record!.sources).toEqual([{ url: 'https://example.org/x', kind: 'reference' }]);
    expect(reviewSheet([record!], 'Sheet')).toContain('English explanation.');
  });

  it('fails loudly for an id that is not in the content', () => {
    expect(() =>
      recordsWithWrittenExplanations(
        [
          {
            id: 'NOPE-404',
            explanation: { uk: 'x'.repeat(10), en: 'x'.repeat(10), pl: 'x'.repeat(10) },
            sources: [{ url: 'https://example.org', kind: 'reference' }],
          },
        ],
        [],
      ),
    ).toThrow('No question with id NOPE-404');
  });
});
