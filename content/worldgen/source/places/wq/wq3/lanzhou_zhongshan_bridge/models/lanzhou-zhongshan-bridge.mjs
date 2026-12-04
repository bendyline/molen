import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  truss: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  joint: { slot: 'trim', graph: 'metal_stainless', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  edge: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.89 },
};
const iron = ['a5aaa3', 'a0a8a2', 'a9ada6', '9fa6a1', 'aab0a8'].map(rgb);
const plank = rgb('a7a399'),
  stone = ['a6a093', 'aca698', 'a39e92', 'aca799'].map(rgb);
const steel = rgb('94998f'),
  edge = rgb('969b93');
const length = 233,
  deckY = 7.56,
  spans = 5,
  span = length / spans;
function pier(out, x, i, detail) {
  const n = detail === 'master' ? 16 : detail === 'district' ? 10 : 4;
  const foot = [x, 0],
    r = i === 0 || i === spans ? 3.15 : 2.72;
  lathe(
    out,
    'stone',
    foot,
    [
      [0, r, 5.97],
      [0.34, r, 5.97],
      [5.74, r * 0.82, 4.63],
      [6.9, r * 0.81, 4.47],
      [7.26, r * 0.96, 4.7],
    ],
    n,
    stone[i % 4],
  );
  abox(out, 'stone', [x - r * 0.96, 7.23, -4.72], [x + r * 0.96, 7.56, 4.72], stone[(i + 1) % 4]);
}
function arch(out, x, detail) {
  const n = detail === 'master' ? 16 : detail === 'district' ? 8 : 4;
  const x0 = x - 0.5 * span + 0.38,
    x1 = x + 0.5 * span - 0.38,
    depth = 4.16;
  const rib = (t, s) => {
    const h = deckY + 0.43 + 8.25 * (4 * t * (1 - t));
    return [x0 + (x1 - x0) * t, h, s * depth];
  };
  for (const side of [-1, 1]) {
    const p = Array.from({ length: n + 1 }, (_, i) => rib(i / n, side));
    beamPath(out, 'truss', p, 0.36, 0.44, iron[1]);
    beam(
      out,
      'truss',
      [x0, deckY + 0.21, side * depth],
      [x1, deckY + 0.21, side * depth],
      0.24,
      0.38,
      iron[2],
    );
    for (let i = 1; i < n; i++) {
      if (detail === 'skyline' && i !== 2) continue;
      const current = p[i],
        low = [current[0], deckY + 0.12, current[2]];
      beam(out, 'truss', low, current, 0.16, 0.21, iron[(i + 1) % 5]);
      if (detail !== 'skyline') {
        const next = p[i + 1],
          mate = [next[0], deckY + 0.15, next[2]];
        if (i % 2 === 0) beam(out, 'truss', low, next, 0.13, 0.18, iron[i % 5]);
        else beam(out, 'truss', current, mate, 0.13, 0.18, iron[(i + 2) % 5]);
      }
      if (detail === 'master' && i % 2 === 1)
        beam(
          out,
          'edge',
          [current[0], deckY + 0.2, side * (depth - 0.17)],
          [current[0], deckY + 1.13, side * (depth - 0.17)],
          0.075,
          0.11,
          edge,
        );
    }
    if (detail !== 'skyline')
      beam(
        out,
        'edge',
        [x0, deckY + 1.05, side * (depth - 0.13)],
        [x1, deckY + 1.05, side * (depth - 0.13)],
        0.12,
        0.14,
        edge,
      );
  }
  for (let i = 1; i < n; i++) {
    if (detail === 'skyline' && i % 2 !== 0) continue;
    const u = i / n,
      a = rib(u, -1),
      b = rib(u, 1);
    if (a[1] - deckY < 4.1) continue;
    beam(out, 'truss', a, b, 0.27, 0.29, iron[(i + 2) % 5]);
    if (detail === 'master' && i % 2 === 0 && i + 1 < n)
      beam(out, 'truss', a, rib((i + 1) / n, 1), 0.14, 0.17, iron[0]);
    if (detail !== 'skyline')
      abox(
        out,
        'joint',
        [a[0] - 0.15, a[1] - 0.18, a[2] - 0.18],
        [a[0] + 0.15, a[1] + 0.13, a[2] + 0.18],
        steel,
      );
  }
}
function make(out, detail) {
  abox(out, 'deck', [-length / 2, 7.25, -4.39], [length / 2, deckY, 4.39], plank);
  for (let i = 0; i <= spans; i++) {
    const x = -length / 2 + i * span;
    pier(out, x, i, detail);
    if (i < spans) arch(out, x + span / 2, detail);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
