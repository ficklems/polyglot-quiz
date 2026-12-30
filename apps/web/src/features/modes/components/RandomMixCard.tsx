import type { CatalogResponse } from '@pq/shared';
import { useTranslation } from 'react-i18next';
import type { RoundSettings } from '../../settings/round-settings';

type Props = {
  catalog: CatalogResponse;
  settings: RoundSettings;
  starting: boolean;
  onWiden: () => void;
  onStart: () => void;
};

/** One tap to start (spec §6): no picking, only the round settings apply. */
export function RandomMixCard({ catalog, settings, starting, onWiden, onStart }: Props) {
  const { t } = useTranslation();
  // The catalog already counts under the current region, difficulty and formats.
  const count = catalog.categories.reduce((sum, c) => sum + c.questionCount, 0);
  const categories = catalog.categories.filter((c) => c.questionCount > 0).length;
  const needed = settings.questionCount;
  const enough = count >= needed;

  return (
    <section className="selection-summary random-mix" aria-label={t('modes.random_mix.name')}>
      <p className="selection-status" role="status">
        {enough
          ? t('randomMix.available', { count, categories })
          : t('randomMix.tooFew', { count, needed })}
      </p>
      <p className="section-hint">{t('randomMix.notRanked')}</p>
      {!enough && settings.region !== 'all' && (
        <button type="button" className="secondary-button widen-button" onClick={onWiden}>
          {t('home.widenRegion')}
        </button>
      )}
      <button
        type="button"
        className="primary-button"
        disabled={!enough || starting}
        aria-busy={starting}
        onClick={onStart}
      >
        {t('randomMix.start')}
      </button>
    </section>
  );
}
