import { useTranslation } from 'react-i18next';
import { countByReason, type Mistake } from '../mistakes';

type Props = {
  mistakes: readonly Mistake[];
  /** The round length setting: a review plays at most this many. */
  questionCount: number;
  starting: boolean;
  onStart: () => void;
};

export function ReviewCard({ mistakes, questionCount, starting, onStart }: Props) {
  const { t } = useTranslation();
  const label = t('modes.review_mistakes.name');

  // Empty state (spec §6): say what will appear here instead of offering a start.
  if (mistakes.length === 0) {
    return (
      <section className="selection-summary mode-panel" aria-label={label}>
        <p className="selection-status" role="status">
          {t('review.empty')}
        </p>
      </section>
    );
  }

  const { wrong, skipped } = countByReason(mistakes);
  return (
    <section className="selection-summary mode-panel" aria-label={label}>
      <p className="selection-status" role="status">
        {t('review.pending', { count: mistakes.length })}
      </p>
      <p className="section-hint">
        {t('review.breakdown', { wrong, skipped })}
        <br />
        {t('review.roundSize', { count: Math.min(mistakes.length, questionCount) })}
      </p>
      <button
        type="button"
        className="primary-button"
        disabled={starting}
        aria-busy={starting}
        onClick={onStart}
      >
        {t('review.start')}
      </button>
    </section>
  );
}
