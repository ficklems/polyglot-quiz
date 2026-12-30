import type { GameMode, LeaderboardEntry } from '@pq/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LeaderboardTable } from '../../leaderboard/components/LeaderboardTable';
import { SaveScoreForm } from '../../leaderboard/components/SaveScoreForm';
import { useLeaderboard } from '../../leaderboard/hooks/use-leaderboard';
import type { Board } from '../../leaderboard/leaderboard.utils';

/** Why there is no save form: learning and the random mix are never ranked. */
const NOT_RANKED = {
  classic: 'result.notRanked',
  learning: 'result.notRankedLearning',
  random_mix: 'result.notRankedRandom',
  review_mistakes: 'result.notRankedReview',
} as const satisfies Record<GameMode, string>;

type Props = {
  roundId: string;
  /** null for an unranked round: nothing to save. */
  board: Board | null;
  mode: GameMode;
  title: string;
  score: number;
  correctCount: number;
  total: number;
  /** Wrong or skipped questions of this round. */
  missedCount: number;
  onPlayAgain: () => void;
  /** Starts a review of this round's missed questions. */
  onRetryMissed: () => void;
  onHome: () => void;
};

export function ResultScreen({
  roundId,
  board,
  mode,
  title,
  score,
  correctCount,
  total,
  missedCount,
  onPlayAgain,
  onRetryMissed,
  onHome,
}: Props) {
  const { t } = useTranslation();
  const [saved, setSaved] = useState<LeaderboardEntry | null>(null);
  const ratio = total === 0 ? 0 : correctCount / total;
  const verdictKey =
    ratio === 1 ? 'perfect' : ratio >= 0.7 ? 'great' : ratio >= 0.4 ? 'good' : 'tryAgain';

  return (
    <div className="result">
      <section className="hero result-hero">
        <span className="eyebrow">{title}</span>
        <h1>{t('result.title')}</h1>
        <p className="result-score">{t('result.points', { count: score })}</p>
        <p>{t('result.correct', { correct: correctCount, total })}</p>
        <p className="result-verdict">{t(`result.verdict.${verdictKey}`)}</p>
      </section>

      {board === null ? (
        <p className="status status--info">{t(NOT_RANKED[mode])}</p>
      ) : saved ? (
        <SavedBoard board={board} title={title} entry={saved} />
      ) : (
        <SaveScoreForm roundId={roundId} onSaved={setSaved} />
      )}

      {/* A review is replayed through its missed questions, not a fresh copy of the list. */}
      {mode !== 'review_mistakes' && (
        <button type="button" className="primary-button" onClick={onPlayAgain}>
          {t('result.playAgain')}
        </button>
      )}
      {missedCount > 0 && (
        <button
          type="button"
          className={
            mode === 'review_mistakes' ? 'primary-button' : 'secondary-button result-retry'
          }
          onClick={onRetryMissed}
        >
          {t('result.retryMissed', { count: missedCount })}
        </button>
      )}
      <button type="button" className="secondary-button result-home" onClick={onHome}>
        {t('result.home')}
      </button>
    </div>
  );
}

function SavedBoard({
  board,
  title,
  entry,
}: {
  board: Board;
  title: string;
  entry: LeaderboardEntry;
}) {
  const { t } = useTranslation();
  // Load the board after saving, so the player's own entry is included.
  const { state } = useLeaderboard(board, entry.id);

  return (
    <section className="saved-board">
      <p className="status status--info" role="status">
        {t('save.saved', { rank: entry.rank })}
      </p>
      {state.status === 'success' && (
        <LeaderboardTable
          caption={t('leaderboard.caption', { topic: title })}
          entries={state.entries}
          ownEntry={entry}
        />
      )}
      {state.status === 'error' && (
        <p className="status status--error" role="alert">
          {t('leaderboard.error')}
        </p>
      )}
    </section>
  );
}
