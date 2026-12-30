import { appendFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import type { QuestionRecord, TranslationOverride } from '@pq/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { loadContent } from '../src/content/load-content';
import { recordsWithTranslations, reviewSheet } from '../src/content/review-sheet';
import {
  approveTranslations,
  markChecked,
  withTranslation,
  type TranslationReview,
} from '../src/content/translations';
import { buildTestApp, FIXTURE, FIXTURE_DIR, startRound } from './helpers';

const OPEN_1 = 'OPEN-fixture0000000001';
const OPEN_2 = 'OPEN-fixture0000000002';
const recordOf = (id: string) => FIXTURE.questions.find((q) => q.record.id === id)!.record;

const row = (overrides: Partial<TranslationOverride> = {}): TranslationOverride => ({
  id: OPEN_1,
  prompt: 'Який котячий мем сердитий?',
  options: [
    { id: 'o1', text: 'Grumpy Cat' },
    { id: 'o2', text: 'Nyan Cat' },
    { id: 'o3', text: 'Keyboard Cat' },
    { id: 'o4', text: 'Longcat' },
  ],
  status: 'approved',
  ...overrides,
});

describe('withTranslation', () => {
  it('replaces the Ukrainian prompt and option texts, keeping ids, order and the answer', () => {
    const original = recordOf(OPEN_1);
    const shuffled = row({ options: [...row().options].reverse() });

    const { record, problem } = withTranslation(original, shuffled);

    expect(problem).toBeUndefined();
    expect(record.localizations.uk.prompt).toBe('Який котячий мем сердитий?');
    expect(record.localizations.uk.options?.map((o) => o.id)).toEqual(['o1', 'o2', 'o3', 'o4']);
    expect(record.answer).toEqual(original.answer);
    expect(record.localizations.en).toBe(original.localizations.en);
    expect(record.localizations.pl).toBe(original.localizations.pl);
  });

  it('never changes the record it was given', () => {
    const original = recordOf(OPEN_1);
    const before = structuredClone(original);

    withTranslation(original, row());

    expect(original).toEqual(before);
  });

  it('leaves the record alone and names the problem when the options do not match', () => {
    const original = recordOf(OPEN_1);

    const { record, problem } = withTranslation(
      original,
      row({ options: row().options.slice(0, 3) }),
    );

    expect(record).toBe(original);
    expect(problem).toBe(`${OPEN_1}: options o1,o2,o3 do not match the record (o1,o2,o3,o4)`);
  });

  it('returns the same record when there is no translation', () => {
    const original = recordOf(OPEN_1);
    expect(withTranslation(original, undefined).record).toBe(original);
  });
});

describe('approveTranslations', () => {
  const rows = [
    row(),
    row({ id: OPEN_2, status: 'draft' }),
    row({ id: 'OPEN-3', status: 'draft' }),
  ];

  it('approves every row except the ids the owner listed', () => {
    const result = approveTranslations(rows, new Set([OPEN_2]));

    expect(result.rows.map((r) => [r.id, r.status])).toEqual([
      [OPEN_1, 'approved'],
      [OPEN_2, 'draft'],
      ['OPEN-3', 'approved'],
    ]);
    expect(result).toMatchObject({ approved: 2, drafts: 1, unknownExceptions: [] });
  });

  it('turns an approved row back into a draft when it is listed', () => {
    const result = approveTranslations(rows, new Set([OPEN_1]));
    expect(result.rows[0]!.status).toBe('draft');
  });

  it('reports listed ids that are not in the file instead of ignoring them', () => {
    expect(approveTranslations(rows, new Set(['OPEN-typo'])).unknownExceptions).toEqual([
      'OPEN-typo',
    ]);
  });
});

describe('markChecked', () => {
  const review = (ids: string[]): TranslationReview => ({
    file: 'content/translations/uk/memes.jsonl',
    reviewer: 'independent reviewer',
    checklist: 'docs/content-review/TRANSLATION_REVIEW_CHECKLIST.md',
    reviewedAt: '2026-12-31',
    rows: ids.map((id) => ({ id, verdict: 'ok' as const })),
  });
  const rows = [row({ status: 'draft' }), row({ id: OPEN_2, status: 'approved' })];

  it('marks drafts checked when the review covers every row, keeping approved rows', () => {
    const result = markChecked(rows, review([OPEN_1, OPEN_2]));

    expect(result.rows.map((r) => r.status)).toEqual(['checked', 'approved']);
    expect(result).toMatchObject({ checked: 1, missing: [], unknown: [] });
  });

  it('checks nothing when the review misses a row or names one not in the file', () => {
    expect(markChecked(rows, review([OPEN_1]))).toMatchObject({ checked: 0, missing: [OPEN_2] });
    const extra = markChecked(rows, review([OPEN_1, OPEN_2, 'OPEN-x']));
    expect(extra).toMatchObject({ checked: 0, unknown: ['OPEN-x'] });
    expect(extra.rows.map((r) => r.status)).toEqual(['draft', 'approved']);
  });
});

/** The fixture plus a second imported record and a translations file, in a temporary folder. */
function contentWith(translations: unknown[]): { dir: string } {
  const dir = mkdtempSync(join(tmpdir(), 'pq-translations-'));
  cpSync(FIXTURE_DIR, dir, { recursive: true });
  const second: QuestionRecord = structuredClone(recordOf(OPEN_1));
  second.id = OPEN_2;
  second.factKey = `fixture:${OPEN_2}`;
  second.localizations.en.prompt = 'Which cat meme plays the keyboard?';
  second.answer = { correctOptionId: 'o3' };
  appendFileSync(join(dir, 'questions', 'memes.jsonl'), `\n${JSON.stringify(second)}`);
  mkdirSync(join(dir, 'translations', 'uk'), { recursive: true });
  writeFileSync(
    join(dir, 'translations', 'uk', 'memes.jsonl'),
    translations.map((t) => JSON.stringify(t)).join('\n'),
  );
  return { dir };
}

describe('content loader and translations', () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });

  it('holds a checked translation back until its batch is approved', () => {
    ({ dir } = contentWith([row({ status: 'checked' })]));

    const content = loadContent(dir);
    const question = content.questions.find((q) => q.record.id === OPEN_1)!;

    expect(question.exclusions.uk).toEqual(['translation_awaiting_review']);
    expect(content.report.translations.approved).toBe(0);
  });

  it('quarantines records listed in the project quarantine, in every language', () => {
    ({ dir } = contentWith([row()]));
    writeFileSync(
      join(dir, 'review', 'project_quarantine.jsonl'),
      JSON.stringify({ id: OPEN_1, action: 'quarantine', problem: 'wrong answer key' }),
    );

    const question = loadContent(dir).questions.find((q) => q.record.id === OPEN_1)!;

    expect(question.exclusions.en).toContain('quarantined');
    expect(question.exclusions.uk).toContain('quarantined');
  });

  it('serves an approved translation in Ukrainian and holds a draft back for review', () => {
    ({ dir } = contentWith([
      row(),
      row({ id: OPEN_2, prompt: 'Який котячий мем грає на клавішних?', status: 'draft' }),
    ]));

    const content = loadContent(dir);
    const byId = (id: string) => content.questions.find((q) => q.record.id === id)!;

    expect(byId(OPEN_1).exclusions.uk).toEqual([]);
    expect(byId(OPEN_1).record.localizations.uk.prompt).toBe('Який котячий мем сердитий?');
    expect(byId(OPEN_2).exclusions.uk).toEqual(['translation_awaiting_review']);
    expect(byId(OPEN_2).exclusions.en).toEqual([]);
    expect(content.report.translations).toEqual({
      written: 2,
      approved: 1,
      unknownIds: [],
      invalidRows: [],
    });
  });

  it('reports invalid, repeated, unmatched and unknown rows and keeps the machine text withheld', () => {
    ({ dir } = contentWith([
      row({ id: OPEN_2, options: row().options.slice(0, 2) }),
      row({ id: 'OPEN-missing' }),
      { ...row(), status: 'maybe' },
      row(),
      row({ prompt: 'Ще раз' }),
    ]));

    const content = loadContent(dir);
    const open2 = content.questions.find((q) => q.record.id === OPEN_2)!;

    expect(open2.exclusions.uk).toEqual(['machine_translation_unreviewed']);
    expect(content.report.translations.unknownIds).toEqual(['OPEN-missing']);
    expect(content.report.translations.invalidRows.map((r) => r.line ?? r.problem)).toEqual([
      3,
      5,
      `${OPEN_2}: options o1,o2 do not match the record (o1,o2,o3,o4)`,
    ]);
    expect(content.report.translations.written).toBe(1);
  });
});

describe('translations over the API', () => {
  let app: FastifyInstance;
  let dir: string | undefined;
  afterEach(async () => {
    await app?.close();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it('plays an approved translation in Ukrainian and leaves the draft out', async () => {
    ({ dir } = contentWith([row(), row({ id: OPEN_2, status: 'draft' })]));
    app = await buildTestApp(undefined, loadContent(dir));

    const round = await startRound(app, {
      mode: 'review_mistakes',
      questionIds: [OPEN_1, OPEN_2],
      lang: 'uk',
    });

    expect(round.questions.map((q) => q.id)).toEqual([OPEN_1]);
    expect(round.questions[0]!).toMatchObject({ text: 'Який котячий мем сердитий?' });
    expect(round.unavailableIds).toEqual([OPEN_2]);
  });

  it('still plays both in English', async () => {
    ({ dir } = contentWith([row(), row({ id: OPEN_2, status: 'draft' })]));
    app = await buildTestApp(undefined, loadContent(dir));

    const round = await startRound(app, {
      mode: 'review_mistakes',
      questionIds: [OPEN_1, OPEN_2],
      lang: 'en',
    });

    expect(round.questions.map((q) => q.id).sort()).toEqual([OPEN_1, OPEN_2]);
  });
});

describe('review sheet for translations', () => {
  it('shows the new Ukrainian next to the English and Polish with one approval box', () => {
    const records = recordsWithTranslations([row()], [recordOf(OPEN_1)]);
    const sheet = reviewSheet(records, 'Translations', { checklist: ['UA approved'] });

    expect(sheet).toContain(
      '| Question | Який котячий мем сердитий? | Which cat meme is grumpy? |',
    );
    expect(sheet).toContain('- [ ] UA approved');
    expect(sheet).not.toContain('- [ ] Facts');
    // Imported questions have no explanation: no empty "Why" row.
    expect(sheet).not.toContain('| Why |');
  });

  it('refuses a row that does not match its question', () => {
    expect(() =>
      recordsWithTranslations([row({ options: row().options.slice(0, 1) })], [recordOf(OPEN_1)]),
    ).toThrow('do not match');
  });
});
