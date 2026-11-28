import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
};

/**
 * Asks before leaving a round: the round can't be resumed and its points are lost.
 * A native <dialog> opened with showModal() traps focus and closes on Escape (= stay).
 */
export function QuitDialog({ open, onStay, onLeave }: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="quit-dialog"
      aria-labelledby="quit-title"
      aria-describedby="quit-text"
      onCancel={(event) => {
        event.preventDefault();
        onStay();
      }}
    >
      <h2 id="quit-title" className="section-title">
        {t('quiz.quitTitle')}
      </h2>
      <p id="quit-text">{t('quiz.quitText')}</p>
      <div className="dialog-actions">
        <button type="button" className="primary-button" onClick={onStay} autoFocus>
          {t('quiz.quitStay')}
        </button>
        <button type="button" className="secondary-button" onClick={onLeave}>
          {t('quiz.quitLeave')}
        </button>
      </div>
    </dialog>
  );
}
