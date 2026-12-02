import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { extrude, rgb } from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { mix } from './football-stadium-geometry.mjs';

const grass = rgb('54844a');
const stripes = rgb('5e8b51');
const chalk = rgb('f0eddb');
const safetyYellow = rgb('d4b75e');
const concrete = rgb('777c79');
const turf = rgb('536f50');
const numbers = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg' };
const segments = {
  a: [0.12, 0.83, 1.05, 1.19],
  b: [0.77, 0.9, 0.6, 1.09],
  c: [0.77, 0.9, 0.1, 0.62],
  d: [0.12, 0.83, 0, 0.14],
  e: [0, 0.13, 0.1, 0.62],
  f: [0, 0.13, 0.6, 1.09],
  g: [0.12, 0.83, 0.53, 0.67],
};

export function markedAmericanFootballField(out, mesh, frame, site, level, endZone) {
  const { p, rect } = frame;
  const behindGoal = 54.864;
  const touchline = 24.384;
  const goalLine = 45.72;
  extrude(mesh, 'concrete', site.outline, site.fieldY - 6.4, site.fieldY - 0.18, concrete);
  extrude(mesh, 'concrete', site.fieldDeck, site.fieldY - 3.6, site.fieldY - 0.01, concrete, {
    topSlot: 'turf',
    topColor: turf,
  });
  const count = [5, 10, 10, 20][level];
  for (let i = 0; i < count; i++)
    rect(
      out,
      'turf',
      mix(-goalLine, goalLine, i / count),
      mix(-goalLine, goalLine, (i + 1) / count),
      -touchline,
      touchline,
      0.008,
      i % 2 === 0 ? grass : stripes,
    );
  for (const side of [-1, 1]) {
    const ends = [side * goalLine, side * behindGoal].sort((a, b) => a - b);
    rect(out, 'turf', ...ends, -touchline, touchline, 0.008, endZone);
  }
  const line = (u0, u1, v0, v1) => rect(out, 'mark', u0, u1, v0, v1, 0.028, chalk);
  for (const v of [-touchline, touchline]) line(-behindGoal, behindGoal, v - 0.06, v + 0.06);
  for (const u of [-behindGoal, behindGoal]) line(u - 0.063, u + 0.063, -touchline, touchline);
  for (let yard = -50; yard <= 50; yard += level === 0 ? 10 : 5) {
    const u = yard * 0.9144;
    line(u - 0.061, u + 0.061, -touchline, touchline);
    if (level < 2 || yard % 10 !== 0 || Math.abs(yard) === 50) continue;
    const value = String(50 - Math.abs(yard));
    for (const side of [-1, 1])
      for (const [i, digit] of Array.from(value).entries()) {
        const a = u + side * (i * 0.99 - 1.02);
        for (const segment of numbers[digit]) {
          const [x0, x1, z0, z1] = segments[segment];
          const [lo, hi] = [a + side * x0, a + side * x1].sort((a, b) => a - b);
          const [near, far] = [side * (18.9 + z0), side * (18.9 + z1)].sort((a, b) => a - b);
          line(lo, hi, near, far);
        }
      }
  }
  if (level >= 2)
    for (let yard = -49; yard < 50; yard++) {
      if (yard % 5 === 0) continue;
      const u = yard * 0.9144;
      for (const v of [-23.2, -2.82, 2.82, 23.2]) line(u - 0.053, u + 0.053, v - 0.275, v + 0.275);
    }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const u = side * 55.42;
    beam(out, 'mark', p(side * 57.33, 0.01, 0), p(u, 3.06, 0), 0.19, 0.19, safetyYellow);
    beam(out, 'mark', p(u, 3.06, -2.82), p(u, 3.06, 2.82), 0.106, 0.108, safetyYellow);
    for (const v of [-2.82, 2.82])
      beam(out, 'mark', p(u, 3.06, v), p(u, 12.18, v), 0.092, 0.093, safetyYellow);
  }
}
