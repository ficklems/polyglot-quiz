import type { AnswerResult, MatchPair } from '@pq/shared';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pairsFrom } from '../quiz.utils';

type Item = { id: string; text: string };

type Props = {
  left: Item[];
  right: Item[];
  disabled: boolean;
  result: AnswerResult | null;
  onSubmit: (pairs: MatchPair[]) => void;
};

/**
 * One labelled select per left item: native, keyboard and screen-reader friendly, and easy on
 * a phone. After the answer every row says whether it was right and, if not, the right match.
 */
export function MatchingAnswer({ left, right, disabled, result, onSubmit }: Props) {
  const { t } = useTranslation();
  const baseId = useId();
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const pairs = pairsFrom(
    left.map((l) => l.id),
    chosen,
  );
  const expected = new Map((result?.correctPairs ?? []).map((p) => [p.leftId, p.rightId]));
  const rightText = (id: string | undefined) => right.find((r) => r.id === id)?.text ?? '';
  const locked = disabled || result !== null;

  return (
    <div className="matching-answer" role="group" aria-label={t('quiz.matchingLabel')}>
      <p className="section-hint">{t('quiz.matchingHint')}</p>
      <ul className="matching-list">
        {left.map((item) => {
          const selectId = `${baseId}-${item.id}`;
          const answered = result !== null;
          const isRight = answered && expected.get(item.id) === chosen[item.id];
          return (
            <li
              key={item.id}
              className={`matching-row${answered ? (isRight ? ' matching-row--correct' : ' matching-row--wrong') : ''}`}
            >
              <label className="matching-left" htmlFor={selectId}>
                {item.text}
              </label>
              <select
                id={selectId}
                className="text-input matching-select"
                value={chosen[item.id] ?? ''}
                disabled={locked}
                onChange={(event) => setChosen({ ...chosen, [item.id]: event.target.value })}
              >
                <option value="">{t('quiz.matchingChoose')}</option>
                {right.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.text}
                  </option>
                ))}
              </select>
              {answered && (
                <span className="matching-verdict">
                  {isRight
                    ? t('quiz.pairRight')
                    : t('quiz.pairWrong', { answer: rightText(expected.get(item.id)) })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {!result && (
        <button
          type="button"
          className="primary-button"
          disabled={disabled || pairs === null}
          onClick={() => pairs && onSubmit(pairs)}
        >
          {t('quiz.checkPairs')}
        </button>
      )}
    </div>
  );
}
