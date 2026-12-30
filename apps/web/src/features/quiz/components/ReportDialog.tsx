import { MAX_REPORT_COMMENT, REPORT_REASONS, type Language, type ReportReason } from '@pq/shared';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sendReport } from '../api/reports-api';

type Props = {
  open: boolean;
  questionId: string;
  roundId: string;
  lang: Language;
  onClose: () => void;
  /** Called once the report is saved, so the screen can mark the question as reported. */
  onSent: (questionId: string) => void;
};

type State = 'editing' | 'sending' | 'sent' | 'error';

/**
 * "Report a mistake": the player says what is wrong with the question (wrong answer,
 * translation, typo, other) and may add a comment. A native <dialog> opened with showModal()
 * traps focus and closes on Escape.
 */
export function ReportDialog({ open, questionId, roundId, lang, onClose, onSent }: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const commentId = useId();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [comment, setComment] = useState('');
  const [state, setState] = useState<State>('editing');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // A new report starts empty, also after a sent one.
      setReason(null);
      setComment('');
      setState('editing');
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const submit = async () => {
    if (!reason || state === 'sending') return;
    setState('sending');
    try {
      await sendReport({
        questionId,
        roundId,
        lang,
        reason,
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      });
      setState('sent');
      onSent(questionId);
    } catch {
      setState('error');
    }
  };

  return (
    <dialog
      ref={ref}
      className="quit-dialog report-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className="section-title">
        {t('quiz.reportTitle')}
      </h2>
      {state === 'sent' ? (
        <>
          <p role="status">{t('quiz.reportThanks')}</p>
          <div className="dialog-actions">
            <button type="button" className="primary-button" onClick={onClose} autoFocus>
              {t('quiz.reportClose')}
            </button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <fieldset className="report-reasons">
            <legend>{t('quiz.reportReasonLegend')}</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r} className="report-reason">
                <input
                  type="radio"
                  name="report-reason"
                  value={r}
                  checked={reason === r}
                  onChange={() => setReason(r)}
                />
                {t(`quiz.reportReasons.${r}`)}
              </label>
            ))}
          </fieldset>
          <label htmlFor={commentId} className="report-comment-label">
            {t('quiz.reportComment')}
          </label>
          <textarea
            id={commentId}
            className="report-comment"
            value={comment}
            maxLength={MAX_REPORT_COMMENT}
            rows={3}
            onChange={(event) => setComment(event.target.value)}
          />
          {state === 'error' && (
            <p className="status status--error" role="alert">
              {t('quiz.reportError')}
            </p>
          )}
          <div className="dialog-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={!reason || state === 'sending'}
            >
              {t('quiz.reportSend')}
            </button>
            <button type="button" className="secondary-button" onClick={onClose}>
              {t('quiz.reportCancel')}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
