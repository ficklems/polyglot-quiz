import type { GameMode } from '@pq/shared';
import { useEffect, useState } from 'react';
import { readStored, writeStored } from '../../shared/storage';
import { GAME_MODE_STORAGE_KEY, parseGameMode } from './game-mode';

/** Kept between visits like the round settings, so "Back to topics" returns to the same mode. */
export function useGameMode() {
  const [mode, setMode] = useState<GameMode>(() =>
    parseGameMode(readStored(GAME_MODE_STORAGE_KEY)),
  );
  useEffect(() => writeStored(GAME_MODE_STORAGE_KEY, mode), [mode]);
  return { mode, setMode };
}
