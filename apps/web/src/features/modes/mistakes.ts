import { LANGUAGES, MAX_REVIEW_IDS, type Language } from '@pq/shared';
import { readStored, writeStored } from '../../shared/storage';

/**
 * Review Mistakes keeps its list in the browser (spec §6: no account for single-device
 * persistence), per language: a mistake is reviewed in the language it was made in.
 */
export const MISTAKES_STORAGE_KEY = 'pq.mistakes';

/** Plenty for many reviews; the oldest go first when the list is full. */
export const MAX_MISTAKES_PER_LANGUAGE = 200;
const LIMIT = Math.min(MAX_MISTAKES_PER_LANGUAGE, MAX_REVIEW_IDS);

/** "skipped" = ran out of time, or asked for the answer in an untimed round (spec: track both). */
export type MistakeReason = 'wrong' | 'skipped';
export type Mistake = { id: string; reason: MistakeReason };
/** Oldest first, one entry per question. */
export type MistakeBook = Record<Language, Mistake[]>;

export const EMPTY_BOOK: MistakeBook = { uk: [], en: [], pl: [] };

function isMistake(value: unknown): value is Mistake {
  if (!value || typeof value !== 'object') return false;
  const { id, reason } = value as Record<string, unknown>;
  return typeof id === 'string' && id.length > 0 && (reason === 'wrong' || reason === 'skipped');
}

/** Anything unreadable is dropped entry by entry, so one bad value doesn't lose the rest. */
export function parseMistakes(stored: string | null): MistakeBook {
  let value: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(stored ?? '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      value = parsed as Record<string, unknown>;
    }
  } catch {
    // Unreadable: start empty.
  }
  const book = { ...EMPTY_BOOK };
  for (const lang of LANGUAGES) {
    const list = value[lang];
    if (!Array.isArray(list)) continue;
    const seen = new Set<string>();
    book[lang] = list
      .filter(isMistake)
      .filter((m) => !seen.has(m.id) && seen.add(m.id))
      .map(({ id, reason }) => ({ id, reason }))
      .slice(-LIMIT);
  }
  return book;
}

/**
 * A right answer resolves the question; a wrong or skipped one (re)adds it as the newest, so a
 * question missed again waits behind the others.
 */
export function recordAnswer(
  book: MistakeBook,
  lang: Language,
  questionId: string,
  outcome: { correct: boolean; timedOut: boolean },
): MistakeBook {
  const rest = book[lang].filter((m) => m.id !== questionId);
  const next: Mistake[] = outcome.correct
    ? rest
    : [...rest, { id: questionId, reason: outcome.timedOut ? 'skipped' : 'wrong' }];
  return { ...book, [lang]: next.slice(-LIMIT) };
}

/** Drops questions the API can no longer play (removed from the content or no longer served). */
export function forgetMistakes(
  book: MistakeBook,
  lang: Language,
  ids: readonly string[],
): MistakeBook {
  return { ...book, [lang]: book[lang].filter((m) => !ids.includes(m.id)) };
}

export function countByReason(list: readonly Mistake[]): Record<MistakeReason, number> {
  return {
    wrong: list.filter((m) => m.reason === 'wrong').length,
    skipped: list.filter((m) => m.reason === 'skipped').length,
  };
}

export function readMistakes(): MistakeBook {
  return parseMistakes(readStored(MISTAKES_STORAGE_KEY));
}

function saveMistakes(book: MistakeBook): void {
  writeStored(MISTAKES_STORAGE_KEY, JSON.stringify(book));
}

export function rememberAnswer(
  lang: Language,
  questionId: string,
  outcome: { correct: boolean; timedOut: boolean },
): void {
  saveMistakes(recordAnswer(readMistakes(), lang, questionId, outcome));
}

export function forgetUnavailable(lang: Language, ids: readonly string[]): void {
  if (ids.length > 0) saveMistakes(forgetMistakes(readMistakes(), lang, ids));
}
