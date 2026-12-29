import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo';

export type Pin = { id: string; lat: number; lon: number };

/** Smallest map span in degrees, so pins in one country still show the country around them. */
const MIN_SPAN = 12;

/**
 * The area to show: the pins' bounding box, widened to at least MIN_SPAN degrees and padded,
 * so the right answer is never at the very edge (which would hint at it).
 */
export function mapBounds(pins: readonly Pin[]): [[number, number], [number, number]] {
  const lons = pins.map((p) => p.lon);
  const lats = pins.map((p) => p.lat);
  const widen = (min: number, max: number, limit: number): [number, number] => {
    const span = Math.max(max - min, MIN_SPAN) * 1.3;
    const mid = (min + max) / 2;
    return [Math.max(mid - span / 2, -limit), Math.min(mid + span / 2, limit)];
  };
  const [west, east] = widen(Math.min(...lons), Math.max(...lons), 180);
  const [south, north] = widen(Math.min(...lats), Math.max(...lats), 80);
  return [
    [west, south],
    [east, north],
  ];
}

/** A Mercator projection fitted to the pins in a width × height box. */
export function fitProjection(pins: readonly Pin[], width: number, height: number) {
  const [[west, south], [east, north]] = mapBounds(pins);
  const frame: GeoPermissibleObjects = {
    type: 'MultiPoint',
    coordinates: [
      [west, south],
      [east, north],
      [west, north],
      [east, south],
    ],
  };
  const projection = geoMercator().fitExtent(
    [
      [8, 8],
      [width - 8, height - 8],
    ],
    frame,
  );
  return { projection, path: geoPath(projection) };
}
