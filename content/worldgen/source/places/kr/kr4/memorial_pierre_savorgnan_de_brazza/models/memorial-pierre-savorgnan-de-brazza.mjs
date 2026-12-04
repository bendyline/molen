import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.72 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.21 },
};
const marble = rgb('d8cebd');
const cream = rgb('e1d7c6');
const rock = rgb('a8a399');
const dark = rgb('7e827d');
const roof = rgb('c5bfaf');
const glass = ['5a767a', '647d7d', '6a8682', '5e7674'].map(rgb);

function rotunda(out, slot, center, count, y0, y1, r0, r1, color, cap = false) {
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count,
      b = (2 * Math.PI * (i + 1)) / count;
    const p = (y, r, t) => [center[0] + Math.cos(t) * r, y, center[1] + Math.sin(t) * r];
    quad4(out, slot, p(y0, r0, a), p(y1, r1, a), p(y1, r1, b), p(y0, r0, b), color);
    if (cap) tri(out, slot, [center[0], y1, center[1]], p(y1, r1, b), p(y1, r1, a), color);
  }
}
function make(out, detail) {
  const count = detail === 0 ? 18 : detail === 1 ? 30 : 60;
  rotunda(out, 'foundation', [0, 0], count, 0, 1.03, 18.7, 18.43, rock, true);
  rotunda(out, 'stone', [0, 0], count, 0.98, 10.95, 17, 16.98, marble);
  rotunda(out, 'trim', [0, 0], count, 10.78, 11.86, 17.93, 17.93, cream);
  rotunda(out, 'roof', [0, 0], count, 11.86, 12.48, 17.98, 16.98, roof, true);
  rotunda(out, 'trim', [0, 0], count, 12.41, 12.9, 7.61, 7.61, marble);
  rotunda(out, 'glazing', [0, 0], count, 12.86, 14.39, 7.5, 6.31, glass[1]);
  rotunda(out, 'glazing', [0, 0], count, 14.39, 15.15, 6.31, 3.68, glass[0]);
  rotunda(out, 'roof', [0, 0], count, 15.15, 15.39, 3.68, 1.61, roof, true);

  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint);
  for (let i = 0; i < 4; i++)
    box(
      'foundation',
      -12.95 + i * 0.23,
      i * 0.24,
      16.9 - i * 0.15,
      12.95 - i * 0.23,
      (i + 1) * 0.25,
      29.25 - i * 1.36,
      i % 2 ? cream : rock,
    );
  box('foundation', -12.2, 1, 9, 12.2, 1.48, 24.89, cream);
  box('glazing', -8.5, 1.45, 15.43, 8.5, 9.69, 17.16, glass[1]);
  for (const x of [-8.55, -5.1, -1.72, 1.72, 5.1, 8.55]) {
    box('trim', x - 0.105, 1.45, 17.07, x + 0.105, 9.67, 17.26, cream);
  }
  for (const y of [4.17, 7.22]) box('trim', -8.54, y, 17.09, 8.54, y + 0.136, 17.27, cream);
  box('stone', -11.25, 9.6, 13.15, 11.25, 10.92, 23.56, marble);
  box('trim', -11.78, 10.81, 13, 11.78, 11.54, 23.71, cream);

  const peak = [0, 15.09, 23.67],
    left = [-11.58, 11.51, 23.67],
    right = [11.58, 11.51, 23.67];
  const setback = (v) => [v[0], v[1], 14];
  tri(out, 'stone', left, right, peak, marble);
  tri(out, 'stone', setback(left), setback(peak), setback(right), marble);
  quad4(out, 'roof', left, peak, setback(peak), setback(left), roof);
  quad4(out, 'roof', peak, right, setback(right), setback(peak), roof);
  const smallRing = detail === 0 ? 6 : 10;
  for (const x of [-9.4, -3.12, 3.12, 9.4]) {
    rotunda(out, 'trim', [x, 22.16], smallRing, 1.47, 1.94, 0.83, 0.83, cream);
    rotunda(out, 'stone', [x, 22.16], smallRing, 1.93, 9.34, 0.61, 0.53, marble);
    rotunda(out, 'trim', [x, 22.16], smallRing, 9.27, 9.7, 0.72, 0.79, cream);
  }
  const panes = detail === 0 ? 10 : detail === 1 ? 14 : 16;
  for (let i = 0; i < panes; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / panes;
    if (Math.sin(a) > 0.85) continue;
    const F = facade([Math.cos(a) * 16.99, Math.sin(a) * 16.99], [Math.sin(a), -Math.cos(a)]);
    opening(out, F, 0, 1.45, detail === 0 ? 4.7 : 3.54, 7.13, {
      head: 'round',
      d: 0.08,
      frameWidth: detail === 0 ? 0 : 0.15,
      frameSlot: 'trim',
      glassSlot: 'glazing',
      frame: cream,
      glass: glass[i % glass.length],
    });
  }
  box('foundation', -1.58, 0, 34.4, 1.58, 0.49, 37.56, rock);
  box('stone', -1.17, 0.47, 34.8, 1.17, 2.27, 37.16, cream);
  box('trim', -1.35, 2.22, 34.66, 1.35, 2.45, 37.3, cream);
  const statue = rgb('c1b7a5');
  box('stone', -0.52, 2.44, 35.62, -0.12, 4.12, 36.15, statue);
  box('stone', 0.1, 2.44, 35.75, 0.52, 4.12, 36.22, statue);
  box('stone', -0.47, 3.87, 35.56, 0.46, 5.38, 36.23, statue);
  box('stone', -0.22, 5.29, 35.68, 0.22, 5.86, 36.08, statue);
  if (detail > 0) {
    box('stone', 0.43, 4.02, 35.5, 0.68, 5.11, 35.92, statue);
    box('trim', 0.55, 2.45, 35.43, 0.64, 4.52, 35.52, dark);
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
