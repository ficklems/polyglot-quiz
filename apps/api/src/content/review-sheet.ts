import {
  LANGUAGES,
  type ExplanationOverride,
  type Language,
  type QuestionRecord,
  type TranslationOverride,
} from '@pq/shared';
import { withTranslation } from './translations';

export type SheetOptions = {
  /** Lines under the title, after the question count. */
  intro?: string[];
  /** Boxes under each question; by default facts and the text in every language. */
  checklist?: string[];
};

const DEFAULT_CHECKLIST = ['Facts', 'UA text', 'EN text', 'PL text'];

/**
 * A Markdown sheet for reviewing questions by hand: every language side by side, the right
 * answer marked, the sources linked and a checklist per question. Written for owner review of
 * new or translated content (phase 7), so nothing has to be read out of raw JSON.
 */
export function reviewSheet(
  records: readonly QuestionRecord[],
  title: string,
  options: SheetOptions = {},
): string {
  const lines = [`# ${title}`, ''];
  lines.push(
    `${records.length} questions. Tick a box when that part is checked; note fixes under the question.`,
    'The right answer is marked ✅ (for order and matching questions the right order or pairs are shown).',
    ...(options.intro ?? []),
    '',
  );
  const checklist = options.checklist ?? DEFAULT_CHECKLIST;
  for (const record of records) {
    lines.push(
      `## ${record.id} · ${record.type.replaceAll('_', ' ')} · ${record.difficulty} · ${record.region}`,
      '',
    );
    lines.push(`| | ${LANGUAGES.map((l) => LABEL[l]).join(' | ')} |`);
    lines.push(`| --- | ${LANGUAGES.map(() => '---').join(' | ')} |`);
    lines.push(row('Question', record, (l) => record.localizations[l].prompt));
    lines.push(row('Answer', record, (l) => answerCell(record, l)));
    // Imported questions came without explanations: no empty "Why" row for them.
    if (LANGUAGES.some((l) => record.localizations[l].explanation)) {
      lines.push(row('Why', record, (l) => record.localizations[l].explanation ?? '—'));
    }
    lines.push('');
    const urls = record.sources
      .map((s) => (s && typeof s === 'object' ? (s as { url?: unknown }).url : undefined))
      .filter((u): u is string => typeof u === 'string');
    lines.push(
      urls.length ? `Sources: ${urls.map((u, i) => `[${i + 1}](${u})`).join(' · ')}` : 'Sources: —',
      '',
    );
    lines.push(...checklist.map((item) => `- [ ] ${item}`), '');
  }
  return lines.join('\n');
}

/** As the language switcher shows them (the code for Ukrainian is uk, the label UA). */
const LABEL: Record<Language, string> = { uk: 'UA', en: 'EN', pl: 'PL' };

function row(label: string, record: QuestionRecord, cell: (lang: Language) => string): string {
  return `| ${label} | ${LANGUAGES.map((l) => escape(cell(l))).join(' | ')} |`;
}

function answerCell(record: QuestionRecord, lang: Language): string {
  const loc = record.localizations[lang];
  const answer = record.answer;
  const textOf = (items: { id: string; text: string }[] | undefined, id: string) =>
    items?.find((o) => o.id === id)?.text ?? id;
  if ('pairs' in answer) {
    return answer.pairs
      .map((p) => `${textOf(loc.leftItems, p.leftId)} → ${textOf(loc.rightItems, p.rightId)}`)
      .join('<br>');
  }
  if ('orderedOptionIds' in answer) {
    return answer.orderedOptionIds
      .map((id, i) => `${i + 1}. ${textOf(loc.options, id)}`)
      .join('<br>');
  }
  return (loc.options ?? [])
    .map((o) => (o.id === answer.correctOptionId ? `✅ **${o.text}**` : o.text))
    .join('<br>');
}

/** Pipes and line breaks would break the table. */
function escape(text: string): string {
  return text.replaceAll('|', '\\|').replaceAll('\n', ' ');
}

/**
 * For a file of written explanations: the records they belong to, with the written text and
 * the row's sources, so the sheet shows the question, its answer and the new explanation.
 */
export function recordsWithWrittenExplanations(
  rows: readonly ExplanationOverride[],
  records: readonly QuestionRecord[],
): QuestionRecord[] {
  const byId = new Map(records.map((r) => [r.id, r]));
  return rows.map((row) => {
    const record = byId.get(row.id);
    if (!record) throw new Error(`No question with id ${row.id}`);
    const localizations = { ...record.localizations };
    for (const lang of LANGUAGES) {
      localizations[lang] = { ...localizations[lang], explanation: row.explanation[lang] };
    }
    return { ...record, localizations, sources: row.sources };
  });
}

/**
 * For a file of Ukrainian translations: the records with the written Ukrainian in place of the
 * machine translation, so the sheet shows it next to the English and Polish it came from.
 */
export function recordsWithTranslations(
  rows: readonly TranslationOverride[],
  records: readonly QuestionRecord[],
): QuestionRecord[] {
  const byId = new Map(records.map((r) => [r.id, r]));
  return rows.map((row) => {
    const record = byId.get(row.id);
    if (!record) throw new Error(`No question with id ${row.id}`);
    const translated = withTranslation(record, row);
    if (translated.problem) throw new Error(translated.problem);
    return translated.record;
  });
}
