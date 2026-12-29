import type { AnswerResult, MatchPair, OptionId, RoundQuestion } from '@pq/shared';

/** Whole seconds left, rounded up so the display shows 20 → 1 and hits 0 only at the end. */
export function secondsLeft(startedAt: number, now: number, limitSeconds: number): number {
  const remainingMs = startedAt + limitSeconds * 1000 - now;
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

export type OptionState = 'idle' | 'correct' | 'wrong' | 'dimmed';

/**
 * How an option looks after the player answers: the right answer is always marked,
 * the player's wrong pick is marked as wrong, everything else is dimmed.
 */
export function optionState(
  optionId: OptionId,
  picked: OptionId | null,
  result: AnswerResult | null,
): OptionState {
  if (!result) return 'idle';
  if (optionId === result.correctOptionId) return 'correct';
  if (optionId === picked) return 'wrong';
  return 'dimmed';
}

export function optionText(question: RoundQuestion, optionId: OptionId): string {
  if (question.kind === 'matching') return '';
  return question.options.find((o) => o.id === optionId)?.text ?? '';
}

/** Moves the item at `index` up (delta -1) or down (+1); out-of-range moves change nothing. */
export function moveItem<T>(items: readonly T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) {
    return [...items];
  }
  const next = [...items];
  [next[index], next[target]] = [next[target] as T, next[index] as T];
  return next;
}

/** Per position: whether the player's order has the right item there. */
export function orderMarks(submitted: readonly string[], correct: readonly string[]): boolean[] {
  return submitted.map((id, i) => correct[i] === id);
}

/** Pairs to send once every left item has a right item chosen; null while incomplete. */
export function pairsFrom(
  leftIds: readonly string[],
  chosen: Readonly<Record<string, string>>,
): MatchPair[] | null {
  if (!leftIds.every((id) => chosen[id])) return null;
  return leftIds.map((leftId) => ({ leftId, rightId: chosen[leftId]! }));
}
