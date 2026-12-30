import { DEFAULT_GAME_MODE, gameModeSchema, type GameMode } from '@pq/shared';

export const GAME_MODE_STORAGE_KEY = 'pq.gameMode';

/** The mode chosen last time; anything unknown (an old or edited value) falls back to classic. */
export function parseGameMode(stored: string | null): GameMode {
  const parsed = gameModeSchema.safeParse(stored);
  return parsed.success ? parsed.data : DEFAULT_GAME_MODE;
}

/** Classic and learning are played on a source the player picks; the others choose their own. */
export type SourceMode = Extract<GameMode, 'classic' | 'learning'>;

export function isSourceMode(mode: GameMode): mode is SourceMode {
  return mode === 'classic' || mode === 'learning';
}
