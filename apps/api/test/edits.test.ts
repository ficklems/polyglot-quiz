import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { QuestionRecord, TextEdit } from '@pq/shared';
import { textEditSchema } from '@pq/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { withEdit } from '../src/content/edits';
import { loadContent } from '../src/content/load-content';
import { editSampleSheet, type SampleRecord } from '../src/content/sampling';
import { FIXTURE_DIR } from './helpers';

const fixtureRecord = (): QuestionRecord => {
  const content = loadContent(FIXTURE_DIR);
  return structuredClone(content.questions[0]!.record);
};

const edit = (overrides: Partial<TextEdit> = {}): TextEdit => ({
  id: fixtureRecord().id,
  reason: 'names',
  status: 'approved',
  ...overrides,
});

describe('textEditSchema', () => {
  it('accepts an edit of some fields and rejects unknown fields or empty text', () => {
    expect(textEditSchema.safeParse(edit({ prompt: 'Хто?' })).success).toBe(true);
    expect(textEditSchema.safeParse({ ...edit(), comment: 'x' }).success).toBe(false);
    expect(textEditSchema.safeParse(edit({ prompt: '  ' })).success).toBe(false);
    expect(textEditSchema.safeParse({ ...edit(), reason: 'style' }).success).toBe(false);
  });
});

describe('withEdit', () => {
  it('replaces the prompt and only the options it names, in one language', () => {
    const record = fixtureRecord();
    const [first, second] = record.localizations.uk.options!;

    const { record: edited, problem } = withEdit(
      record,
      edit({ prompt: 'Новий текст?', options: [{ id: second!.id, text: 'Тейлор Свіфт' }] }),
      'uk',
    );

    expect(problem).toBeUndefined();
    expect(edited.localizations.uk.prompt).toBe('Новий текст?');
    expect(edited.localizations.uk.options![0]).toEqual(first);
    expect(edited.localizations.uk.options![1]!.text).toBe('Тейлор Свіфт');
    expect(edited.localizations.en).toEqual(record.localizations.en);
    expect(record.localizations.uk.prompt).not.toBe('Новий текст?');
  });

  it('refuses an option id the record does not have', () => {
    const result = withEdit(fixtureRecord(), edit({ options: [{ id: 'o9', text: 'x' }] }), 'uk');
    expect(result.problem).toMatch(/options o9 not in the record/);
  });
});

describe('content loader and text edits', () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });
  const withEdits = (rows: TextEdit[]) => {
    dir = mkdtempSync(join(tmpdir(), 'pq-edits-'));
    cpSync(FIXTURE_DIR, dir, { recursive: true });
    mkdirSync(join(dir, 'edits', 'uk'), { recursive: true });
    writeFileSync(
      join(dir, 'edits', 'uk', 'names.jsonl'),
      rows.map((r) => JSON.stringify(r)).join('\n'),
    );
    return loadContent(dir);
  };

  it('applies an approved edit and keeps serving the record', () => {
    const before = loadContent(FIXTURE_DIR).questions[0]!;
    const content = withEdits([edit({ prompt: 'Зовсім новий текст?' })]);
    const after = content.questions.find((q) => q.record.id === before.record.id)!;

    expect(after.record.localizations.uk.prompt).toBe('Зовсім новий текст?');
    expect(after.exclusions.uk).toEqual(before.exclusions.uk);
    expect(content.report.edits).toMatchObject({ written: 1, approved: 1, invalidRows: [] });
  });

  it('keeps the current text while an edit is a draft or checked', () => {
    const before = loadContent(FIXTURE_DIR).questions[0]!;
    const content = withEdits([edit({ prompt: 'Ще не схвалено?', status: 'checked' })]);
    const after = content.questions.find((q) => q.record.id === before.record.id)!;

    expect(after.record.localizations.uk.prompt).toBe(before.record.localizations.uk.prompt);
    expect(after.exclusions.uk).toEqual(before.exclusions.uk);
    expect(content.report.edits).toMatchObject({ written: 1, approved: 0 });
  });

  it('reports edits for unknown ids and invalid rows', () => {
    dir = mkdtempSync(join(tmpdir(), 'pq-edits-'));
    cpSync(FIXTURE_DIR, dir, { recursive: true });
    mkdirSync(join(dir, 'edits', 'uk'), { recursive: true });
    writeFileSync(
      join(dir, 'edits', 'uk', 'names.jsonl'),
      [JSON.stringify(edit({ id: 'OPEN-missing0001', prompt: 'x' })), '{"id":"bad"}'].join('\n'),
    );

    const report = loadContent(dir).report.edits;

    expect(report.unknownIds).toEqual(['OPEN-missing0001']);
    expect(report.invalidRows).toHaveLength(1);
  });
});

describe('editSampleSheet', () => {
  it('shows each changed field as served now and as edited, with the English', () => {
    const sample: SampleRecord = {
      id: 'S-003',
      target: 'content/edits/uk/names-001.jsonl',
      kind: 'edits',
      population: 300,
      size: 1,
      acceptMax: 1,
      seed: 1,
      items: ['OPEN-1'],
      createdAt: '2026-12-31',
    };

    const sheet = editSampleSheet(sample, [
      {
        id: 'OPEN-1',
        category: 'music',
        changes: [
          {
            field: 'prompt',
            before: 'Хто такий Elvis?',
            after: 'Хто такий Елвіс?',
            en: 'Who is Elvis?',
          },
        ],
      },
    ]);

    expect(sheet).toContain('# Sample S-003: text edits');
    expect(sheet).toContain('## 1. OPEN-1 · music');
    expect(sheet).toContain('  - now: Хто такий Elvis?');
    expect(sheet).toContain('  - edited: Хто такий Елвіс?');
    expect(sheet).toContain('  - EN: Who is Elvis?');
  });
});
