import { GAME_MODES, type GameMode } from '@pq/shared';
import { useTranslation } from 'react-i18next';

type Props = {
  mode: GameMode;
  onChange: (mode: GameMode) => void;
};

const ICONS: Record<GameMode, string> = {
  // Stopwatch, open book, shuffle arrows, "repeat" arrow.
  classic: 'M12 8v5l3 2M9 2h6M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  learning: 'M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z',
  random_mix: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  review_mistakes: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
};

/** Spec §6 main menu. Buttons carry only the name; the chosen mode is explained below them. */
export function ModePicker({ mode, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <section className="picker mode-picker" aria-labelledby="mode-heading">
      <h2 id="mode-heading" className="section-title">
        {t('modes.heading')}
      </h2>
      <div className="mode-grid" role="group" aria-labelledby="mode-heading">
        {GAME_MODES.map((m) => (
          <button
            key={m}
            type="button"
            className="mode-card"
            aria-pressed={mode === m}
            onClick={() => onChange(m)}
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={ICONS[m]} />
            </svg>
            <span>{t(`modes.${m}.name`)}</span>
          </button>
        ))}
      </div>
      <p className="section-hint mode-hint">{t(`modes.${mode}.hint`)}</p>
    </section>
  );
}
