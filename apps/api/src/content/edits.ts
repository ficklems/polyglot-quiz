import type { Language, QuestionRecord, TextEdit } from '@pq/shared';

/**
 * Applies an approved text edit (content/edits/<lang>/) to one language of a record. The ids it
 * names must exist in the record; options and items it does not name keep their text. The input
 * record is not changed.
 */
export function withEdit(
  record: QuestionRecord,
  row: TextEdit,
  lang: Language,
): { record: QuestionRecord; problem?: string } {
  const loc = record.localizations[lang];
  for (const field of ['options', 'leftItems', 'rightItems'] as const) {
    const known = new Set((loc[field] ?? []).map((x) => x.id));
    const unknown = (row[field] ?? []).filter((x) => !known.has(x.id)).map((x) => x.id);
    if (unknown.length) {
      return { record, problem: `${row.id}: ${field} ${unknown.join(',')} not in the record` };
    }
  }
  const replace = <T extends { id: string; text: string }>(
    items: T[] | undefined,
    edits: { id: string; text: string }[] | undefined,
  ): T[] | undefined => {
    if (!items || !edits) return items;
    const byId = new Map(edits.map((e) => [e.id, e.text]));
    return items.map((item) => (byId.has(item.id) ? { ...item, text: byId.get(item.id)! } : item));
  };
  const edited = {
    ...loc,
    ...(row.prompt ? { prompt: row.prompt } : {}),
    ...(row.explanation ? { explanation: row.explanation } : {}),
    ...(row.answerFeedback ? { answerFeedback: row.answerFeedback } : {}),
  };
  if (loc.options) edited.options = replace(loc.options, row.options);
  if (loc.leftItems) edited.leftItems = replace(loc.leftItems, row.leftItems);
  if (loc.rightItems) edited.rightItems = replace(loc.rightItems, row.rightItems);
  return { record: { ...record, localizations: { ...record.localizations, [lang]: edited } } };
}
