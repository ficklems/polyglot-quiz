import { LANGUAGES, type Language, type QuestionRecord } from '@pq/shared';

/**
 * "Correct answer: John Lennon." repeats what the feedback line already says. The archive has
 * such texts in all three languages; they are not served as explanations.
 */
const ANSWER_ONLY =
  /^\s*(?:the\s+)?correct answer|^\s*правильна відповідь|^\s*poprawna odpowiedź/iu;

export function isAnswerOnly(text: string | null | undefined): boolean {
  return typeof text === 'string' && ANSWER_ONLY.test(text);
}

export type ExplanationResult = {
  record: QuestionRecord;
  /** A written explanation from content/explanations replaced the record's own. */
  written: boolean;
  /** Languages whose answer-only explanation was dropped. */
  hidden: Language[];
};

/**
 * The explanations a record is served with: the written ones when there are any, otherwise
 * its own, minus those that only repeat the answer. Returns a copy when anything changes.
 */
export function withExplanations(
  record: QuestionRecord,
  written?: Record<Language, string>,
): ExplanationResult {
  const hidden: Language[] = [];
  const localizations = { ...record.localizations };
  for (const lang of LANGUAGES) {
    const own = localizations[lang];
    if (written) {
      localizations[lang] = { ...own, explanation: written[lang].trim() };
    } else if (isAnswerOnly(own.explanation)) {
      localizations[lang] = { ...own, explanation: null };
      hidden.push(lang);
    }
  }
  if (!written && hidden.length === 0) return { record, written: false, hidden };
  return { record: { ...record, localizations }, written: Boolean(written), hidden };
}
