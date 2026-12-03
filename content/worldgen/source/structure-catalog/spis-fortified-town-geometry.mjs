import {
  facade,
  fbox,
  opening,
  rgb,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { buildCoastalHeritage, surfaces } from './coastal-heritage-geometry.mjs';

export { surfaces };

export function buildSpisFortifiedTown(out, site, detail) {
  const appearance =
    detail < 2 && site.ranges.length > 3
      ? {
          ...site,
          ranges: site.ranges.map((range) => ({
            ...range,
            floors: detail === 0 ? 1 : range.floors,
            spacing: range.spacing * 3.2,
          })),
        }
      : site;
  const infilled = site.infilledGate;
  if (infilled) {
    const ranges = appearance.ranges.map((range) => ({ ...range, front: [0, 0] }));
    buildCoastalHeritage(out, { ...appearance, ranges }, 0);
  } else {
    buildCoastalHeritage(out, appearance, detail);
  }
  if (!infilled) return;
  const gate = infilled;
  const f = facade(gate.at, gate.axis);
  const y = gate.y;
  opening(out, f, gate.width * 0.5, y + 0.047, gate.width * 0.72, 2.57, {
    head: 'round',
    glassSlot: 'stone',
    glass: rgb('a79780'),
    frameSlot: 'stone',
    frame: rgb('bcb096'),
    frameWidth: detail > 1 ? 0.21 : 0.15,
    sill: false,
  });
  fbox(out, 'stone', f, 0, gate.width, y + 2.85, y + 3.05, -0.09, 0.19, rgb('bfae92'));
}
