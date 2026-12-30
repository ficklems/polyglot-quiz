import { describe, expect, it } from 'vitest';
import { isSourceMode, parseGameMode } from './game-mode';

describe('parseGameMode', () => {
  it('reads a stored mode', () => {
    expect(parseGameMode('learning')).toBe('learning');
    expect(parseGameMode('random_mix')).toBe('random_mix');
  });

  it('falls back to classic for nothing stored or an unknown value', () => {
    expect(parseGameMode(null)).toBe('classic');
    expect(parseGameMode('multiplayer')).toBe('classic');
    expect(parseGameMode('"learning"')).toBe('classic');
  });
});

describe('isSourceMode', () => {
  it('is true only for modes played on a picked topic, selection or themed quiz', () => {
    expect(isSourceMode('classic')).toBe(true);
    expect(isSourceMode('learning')).toBe(true);
    expect(isSourceMode('random_mix')).toBe(false);
    expect(isSourceMode('review_mistakes')).toBe(false);
  });
});
