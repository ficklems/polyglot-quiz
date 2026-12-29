import { describe, expect, it } from 'vitest';
import { fitProjection, mapBounds } from './map-view';

const pins = (...coords: [number, number][]) =>
  coords.map(([lat, lon], i) => ({ id: `o${i + 1}`, lat, lon }));

describe('mapBounds', () => {
  it('keeps every pin inside with room to spare, so none sits on the edge', () => {
    const [[west, south], [east, north]] = mapBounds(
      pins([48.9, 2.35], [41.9, 12.5], [52.5, 13.4]),
    );
    expect(west).toBeLessThan(2.35);
    expect(east).toBeGreaterThan(13.4);
    expect(south).toBeLessThan(41.9);
    expect(north).toBeGreaterThan(52.5);
  });

  it('shows at least a country-sized area when pins are close together', () => {
    const [[west, south], [east, north]] = mapBounds(pins([50.06, 19.94], [50.1, 20.0]));
    expect(east - west).toBeGreaterThanOrEqual(12);
    expect(north - south).toBeGreaterThanOrEqual(12);
  });

  it('never goes past the poles or the date line', () => {
    const [[west, south], [east, north]] = mapBounds(pins([78, -170], [-60, 175]));
    expect(west).toBeGreaterThanOrEqual(-180);
    expect(east).toBeLessThanOrEqual(180);
    expect(south).toBeGreaterThanOrEqual(-80);
    expect(north).toBeLessThanOrEqual(80);
  });
});

describe('fitProjection', () => {
  it('puts every pin inside the drawing box', () => {
    const shown = pins([48.9, 2.35], [41.9, 12.5], [52.5, 13.4], [40.4, -3.7]);
    const { projection } = fitProjection(shown, 400, 300);
    for (const pin of shown) {
      const [x, y] = projection([pin.lon, pin.lat])!;
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(400);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(300);
    }
  });
});
