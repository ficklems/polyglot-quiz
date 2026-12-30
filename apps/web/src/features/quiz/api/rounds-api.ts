import {
  answerResultSchema,
  roundSchema,
  type AnswerResult,
  type CreateRoundInput,
  type Language,
  type MatchPair,
  type OptionId,
  type Round,
  type Selection,
} from '@pq/shared';
import { postJson } from '../../../shared/api/http';
import type { SourceMode } from '../../modes/game-mode';
import type { RoundSettings } from '../../settings/round-settings';

/**
 * Where a round's questions come from: the player's own selection or a themed quiz (played
 * classic unless `mode` says learning), the random mix, which chooses its own, or a review.
 * A review without `questionIds` plays the pending list as it is when the round starts.
 */
export type RoundSource =
  | { kind: 'selection'; selection: Selection; mode?: SourceMode }
  | { kind: 'collection'; collectionId: string; mode?: SourceMode }
  | { kind: 'random' }
  | { kind: 'review'; questionIds?: string[] };

/** What createRound sends: a review's ids are resolved by then. */
export type ResolvedSource =
  Exclude<RoundSource, { kind: 'review' }> | { kind: 'review'; questionIds: string[] };

export async function createRound(
  source: ResolvedSource,
  lang: Language,
  settings: RoundSettings,
  avoidIds: string[],
): Promise<Round> {
  const common = { lang, ...settings, avoidIds };
  const body: CreateRoundInput =
    source.kind === 'review'
      ? { ...common, mode: 'review_mistakes', questionIds: source.questionIds }
      : source.kind === 'random'
        ? { ...common, mode: 'random_mix' }
        : source.kind === 'selection'
          ? { ...common, mode: source.mode ?? 'classic', selection: source.selection }
          : { ...common, mode: source.mode ?? 'classic', collectionId: source.collectionId };
  return roundSchema.parse(await postJson('/api/rounds', body));
}

/** One shape per kind; `{ optionId: null }` is a time-out for every kind. */
export type AnswerBody =
  { optionId: OptionId | null } | { order: OptionId[] } | { pairs: MatchPair[] };

export async function submitAnswer(
  roundId: string,
  questionId: string,
  body: AnswerBody,
): Promise<AnswerResult> {
  return answerResultSchema.parse(
    await postJson(`/api/rounds/${roundId}/answers`, { questionId, ...body }),
  );
}

export async function startNextQuestion(roundId: string): Promise<void> {
  await postJson(`/api/rounds/${roundId}/next`);
}
