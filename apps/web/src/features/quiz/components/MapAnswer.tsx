import type { AnswerResult, OptionId } from '@pq/shared';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { fitProjection, type Pin } from '../map-view';
// A fingerprinted file under /assets (cached for good), fetched only when a map question appears.
import countriesUrl from 'world-atlas/countries-50m.json?url';

const WIDTH = 400;
const HEIGHT = 300;
const LETTERS = ['A', 'B', 'C', 'D'];

type Countries = Topology<{ countries: GeometryCollection; land: GeometryCollection }>;

type Props = {
  pins: Pin[];
  picked: OptionId | null;
  result: AnswerResult | null;
  disabled: boolean;
  onPick: (optionId: OptionId) => void;
};

/**
 * Natural Earth countries (public domain, via world-atlas) drawn as SVG: no tile server and no
 * API key. Fetched as plain JSON rather than bundled, so it stays out of the JS chunks.
 * If it fails to load, the pins still show on a blank sea and the question stays playable.
 */
function useCountries(): Countries | null {
  const [data, setData] = useState<Countries | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(countriesUrl, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<Countries>) : null))
      .then((json) => json && setData(json))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  return data;
}

export function MapAnswer({ pins, picked, result, disabled, onPick }: Props) {
  const { t } = useTranslation();
  const countries = useCountries();
  const { projection, path } = useMemo(() => fitProjection(pins, WIDTH, HEIGHT), [pins]);

  const shapes = useMemo(() => {
    if (!countries) return null;
    return {
      land: path(feature(countries, countries.objects.countries)) ?? '',
      borders: path(mesh(countries, countries.objects.countries, (a, b) => a !== b)) ?? '',
    };
  }, [countries, path]);

  const stateOf = (id: OptionId) =>
    !result
      ? 'idle'
      : id === result.correctOptionId
        ? 'correct'
        : id === picked
          ? 'wrong'
          : 'dimmed';

  return (
    <div className="map-answer">
      <svg
        className="map"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={t('quiz.mapLabel', { count: pins.length })}
      >
        <rect className="map-sea" width={WIDTH} height={HEIGHT} rx="16" />
        {shapes && (
          <>
            <path className="map-land" d={shapes.land} />
            <path className="map-borders" d={shapes.borders} />
          </>
        )}
        {pins.map((pin, i) => {
          const [x, y] = projection([pin.lon, pin.lat]) ?? [0, 0];
          return (
            <g
              key={pin.id}
              className={`map-pin map-pin--${stateOf(pin.id)}`}
              transform={`translate(${x} ${y})`}
              // The buttons below are the accessible controls; a click on the pin is a shortcut.
              onClick={() => !disabled && onPick(pin.id)}
              aria-hidden="true"
            >
              <circle r="13" />
              <text textAnchor="middle" dominantBaseline="central">
                {LETTERS[i]}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="answers answers--pins" role="group" aria-label={t('quiz.pinsLabel')}>
        {pins.map((pin, i) => {
          const state = stateOf(pin.id);
          return (
            <button
              key={pin.id}
              type="button"
              className={`answer answer--${state} pin-button`}
              disabled={disabled}
              data-testid={`pin-${pin.id}`}
              onClick={() => onPick(pin.id)}
            >
              <span className="answer-badge" aria-hidden="true">
                {LETTERS[i]}
              </span>
              <span className="visually-hidden">{t('quiz.pin', { letter: LETTERS[i] })}</span>
              {state === 'correct' && (
                <span className="visually-hidden">{t('quiz.correctMark')}</span>
              )}
              {state === 'wrong' && <span className="visually-hidden">{t('quiz.wrongMark')}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
