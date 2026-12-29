import type { AnswerResult, OptionId } from '@pq/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { moveItem, orderMarks } from '../quiz.utils';

type Props = {
  options: { id: OptionId; text: string }[];
  disabled: boolean;
  result: AnswerResult | null;
  onSubmit: (order: OptionId[]) => void;
};

/**
 * Put the items in order with "up"/"down" buttons: works with a keyboard and a screen reader,
 * unlike drag and drop. After the answer each position is marked and the right order is shown.
 */
export function OrderAnswer({ options, disabled, result, onSubmit }: Props) {
  const { t } = useTranslation();
  const [order, setOrder] = useState(() => options.map((o) => o.id));
  const textOf = (id: OptionId) => options.find((o) => o.id === id)?.text ?? '';
  const marks = result?.correctOrder ? orderMarks(order, result.correctOrder) : null;
  const locked = disabled || result !== null;

  return (
    <div className="order-answer">
      <p className="section-hint">{t('quiz.orderHint')}</p>
      <ol className="order-list" aria-label={t('quiz.orderLabel')}>
        {order.map((id, i) => {
          const mark = marks?.[i];
          const state =
            mark === undefined ? '' : mark ? ' order-item--correct' : ' order-item--wrong';
          return (
            <li key={id} className={`order-item${state}`}>
              <span className="answer-badge" aria-hidden="true">
                {i + 1}
              </span>
              <span className="order-text">{textOf(id)}</span>
              {mark !== undefined && (
                <span className="visually-hidden">
                  {mark ? t('quiz.positionRight') : t('quiz.positionWrong')}
                </span>
              )}
              {!locked && (
                <span className="order-moves">
                  <button
                    type="button"
                    className="icon-button order-move"
                    aria-label={t('quiz.moveUp', { item: textOf(id) })}
                    disabled={i === 0}
                    onClick={() => setOrder(moveItem(order, i, -1))}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="icon-button order-move"
                    aria-label={t('quiz.moveDown', { item: textOf(id) })}
                    disabled={i === order.length - 1}
                    onClick={() => setOrder(moveItem(order, i, 1))}
                  >
                    ↓
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!result && (
        <button
          type="button"
          className="primary-button"
          disabled={disabled}
          onClick={() => onSubmit(order)}
        >
          {t('quiz.checkOrder')}
        </button>
      )}
      {result?.correctOrder && !result.correct && (
        <div className="solution">
          <p className="field-label">{t('quiz.correctOrder')}</p>
          <ol className="solution-list">
            {result.correctOrder.map((id) => (
              <li key={id}>{textOf(id)}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
