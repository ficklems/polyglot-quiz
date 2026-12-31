import type { Language } from '@pq/shared';
import type { ContentBundle } from './load-content';

/** What a question shows and what answers it, in one language: enough to spot a giveaway. */
export type QuestionTexts = { prompt: string; answer?: string };

/** Answers too short or too common to give anything away when they appear in another prompt. */
const TRIVIAL = /^(true|false|yes|no|правда|неправда|так|ні|prawda|fałsz|tak|nie|\d{1,4})$/i;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * True when `prompt` names `answer` as a whole phrase: in one round the earlier question
 * would hand the player the answer of the other ("…voiced by Eddie Murphy in Shrek" next to
 * "Who voiced Donkey?").
 */
export function givesAway(answer: string | undefined, prompt: string): boolean {
  const a = answer?.trim();
  if (!a || a.length < 4 || TRIVIAL.test(a)) return false;
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escape(a)}($|[^\\p{L}\\p{N}])`, 'iu').test(prompt);
}

/** Either question of the pair answers the other. */
export function conflict(a: QuestionTexts, b: QuestionTexts): boolean {
  return givesAway(a.answer, b.prompt) || givesAway(b.answer, a.prompt);
}

/**
 * Replaces questions that would give each other away inside one round. Keeps the order and
 * the round length; a replacement comes from `pool` (same category first) and conflicts with
 * nothing already kept. When no replacement fits, the question stays: a rare hint beats a
 * shorter round.
 */
export function avoidGiveaways<T extends { id: string; category: string }>(
  picked: readonly T[],
  pool: readonly T[],
  texts: (id: string) => QuestionTexts | undefined,
): T[] {
  const kept: T[] = [];
  const used = new Set(picked.map((q) => q.id));
  const clashes = (q: T) => {
    const t = texts(q.id);
    return (
      !!t &&
      kept.some((k) => {
        const other = texts(k.id);
        return !!other && conflict(t, other);
      })
    );
  };
  for (const q of picked) {
    if (!clashes(q)) {
      kept.push(q);
      continue;
    }
    const candidates = pool.filter((c) => !used.has(c.id));
    const replacement =
      candidates.find((c) => c.category === q.category && !clashes(c)) ??
      candidates.find((c) => !clashes(c));
    if (replacement) {
      used.add(replacement.id);
      kept.push(replacement);
    } else {
      kept.push(q);
    }
  }
  return kept;
}

/** Prompt and correct answer text per question id, per language, from the loaded content. */
export function textIndex(
  content: Pick<ContentBundle, 'questions'>,
): Map<Language, Map<string, QuestionTexts>> {
  const index = new Map<Language, Map<string, QuestionTexts>>();
  for (const { record } of content.questions) {
    const correct = 'correctOptionId' in record.answer ? record.answer.correctOptionId : undefined;
    for (const [lang, loc] of Object.entries(record.localizations) as [
      Language,
      (typeof record.localizations)['en'],
    ][]) {
      const byId = index.get(lang) ?? new Map<string, QuestionTexts>();
      const answer = correct ? loc.options?.find((o) => o.id === correct)?.text : undefined;
      byId.set(record.id, { prompt: loc.prompt, ...(answer ? { answer } : {}) });
      index.set(lang, byId);
    }
  }
  return index;
}
