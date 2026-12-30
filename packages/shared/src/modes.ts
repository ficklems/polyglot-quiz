import { z } from 'zod';

/**
 * How a round is played (spec §6). Multiplayer comes later (phase 6b).
 * - classic: timed, points, the leaderboard for standard rounds.
 * - learning: no timer and no ranking; the right answer and why after every question.
 * - random_mix: questions from every category, balanced, so the biggest ones don't dominate.
 * - review_mistakes: the questions the player got wrong or skipped, kept in their browser
 *   (no accounts); untimed like learning.
 */
export const GAME_MODES = ['classic', 'learning', 'random_mix', 'review_mistakes'] as const;
export const gameModeSchema = z.enum(GAME_MODES);
export type GameMode = z.infer<typeof gameModeSchema>;
export const DEFAULT_GAME_MODE: GameMode = 'classic';

/** Untimed modes: the server never counts an answer as late, only an explicit skip. */
export function isTimedMode(mode: GameMode): boolean {
  return mode === 'classic' || mode === 'random_mix';
}

/** The most question ids a review round accepts (the browser keeps fewer per language). */
export const MAX_REVIEW_IDS = 300;

/** Modes whose questions come from a source the player picks (topic, selection, themed quiz). */
export function needsSource(mode: GameMode): boolean {
  return mode === 'classic' || mode === 'learning';
}
