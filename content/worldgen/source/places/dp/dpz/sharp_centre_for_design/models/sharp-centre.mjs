/** A white box with scattered black squares on six pairs of leaning colored steel legs. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  metal: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.72, metallic: 0.08 },
  column: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.15 },
};

const white = rgb('eeefec');
const black = rgb('1d2023');
const charcoal = rgb('2b2f33');
const red = rgb('c5262a');
const panes = ['7f9fb4', '93aab6', '5f8098', '86a3b0'].map(rgb);
const paint = {
  yellow: rgb('e3b21c'),
  lemon: rgb('dcc540'),
  navy: rgb('232c3b'),
  purple: rgb('54366d'),
  white: rgb('e4e4dd'),
  maroon: rgb('6b2029'),
  blue: rgb('2d6f9b'),
};

const table = { left: -42, right: 42, back: -15.5, front: 15.5, soffit: 26, top: 35 };
// Squares follow a grid of fourteen rows on the published height of nine metres.
const levels = {
  skyline: { grid: 9 / 7, sides: 4, rings: 1 },
  district: { grid: 9 / 14, sides: 6, rings: 1 },
  street: { grid: 9 / 14, sides: 12, rings: 3 },
  closeup: { grid: 9 / 14, sides: 18, rings: 3 },
};

/** Repeatable value from 0 to 1 for one grid cell. */
function noise(i, j, k) {
  let h = (i * 374761393 + j * 668265263 + k * 1274126177) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2654435761) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Scatters black squares over a rectangle that P(u, v, offset) describes, after the windows.
 * Squares seldom touch along an edge, as on the building.
 */
function squares(out, P, width, height, grid, index, windows, share) {
  const columns = Math.round(width / grid),
    rows = Math.round(height / grid);
  const du = width / columns,
    dv = height / rows;
  const taken = Array.from({ length: rows }, () => new Uint8Array(columns));
  const free = (i, j, w, h) => {
    for (let y = j; y < j + h; y++)
      for (let x = i; x < i + w; x++) if (y >= rows || x >= columns || taken[y][x]) return false;
    return true;
  };
  const put = (slot, i, j, w, h, tint, gap = 0) => {
    for (let y = j; y < j + h; y++) for (let x = i; x < i + w; x++) taken[y][x] = 1;
    const [a, b, c, d] = [i * du + gap, (i + w) * du - gap, j * dv + gap, (j + h) * dv - gap];
    quad4(out, slot, P(a, c), P(b, c), P(b, d), P(a, d), tint);
  };
  // Two storeys of windows of several sizes: mostly two cells square, some single, some tall.
  if (windows) {
    const step = grid > 1 ? 4 : 6;
    for (const [storey, row] of (grid > 1 ? [1, 4] : [3, 9]).entries())
      for (let i = 1; i < columns - 2; i += step) {
        const n = noise(i, row, index + 11),
          m = noise(i, row, index + 29);
        const at = i + Math.floor(m * (step - 2)),
          lift = grid > 1 ? 0 : Math.floor(noise(i, row, index + 43) * 3) - 1;
        const [w, h] = grid > 1 ? [1, 1] : n < 0.56 ? [2, 2] : n < 0.78 ? [1, 1] : n < 0.9 ? [1, 2] : [1, 3];
        if (free(at, row + lift, w, h))
          put('glass', at, row + lift, w, h, panes[Math.floor(m * 97 + storey) % panes.length], 0.04);
      }
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      if (taken[j][i]) continue;
      const beside = (i && taken[j][i - 1] === 1) || (j && taken[j - 1][i] === 1);
      if (noise(i, j, index) > (beside ? share * 0.3 : share * 1.25)) continue;
      const n = noise(i, j, index + 71);
      const [w, h] = n < 0.07 && free(i, j, 2, 1) ? [2, 1] : n > 0.95 && free(i, j, 1, 2) ? [1, 2] : [1, 1];
      put('metal', i, j, w, h, black);
    }
}

function tabletop(out, { grid }) {
  const { left, right, back, front, soffit, top } = table;
  abox(out, 'metal', [left, soffit, back], [right, top, front], white);
  const height = top - soffit;
  const faces = [
    [facade([left, front], [1, 0]), right - left],
    [facade([right, front], [0, -1]), front - back],
    [facade([right, back], [-1, 0]), right - left],
    [facade([left, back], [0, 1]), front - back],
  ];
  for (const [index, [F, width]] of faces.entries())
    squares(out, (u, v) => F.P(u, soffit + v, 0.035), width, height, grid, index + 1, true, 0.14);
  squares(
    out,
    (u, v) => [left + u, soffit - 0.035, back + v],
    right - left,
    front - back,
    grid,
    7,
    false,
    0.085,
  );
}

/** Round steel leg, thickest in its lower half and narrow at the top, like a pencil. */
function leg(out, foot, head, color, { sides, rings }) {
  const at = (t, r) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-2 * Math.PI * (i + 0.5)) / sides;
      return [
        foot[0] + (head[0] - foot[0]) * t + r * Math.cos(a),
        foot[1] + (head[1] - foot[1]) * t,
        foot[2] + (head[2] - foot[2]) * t + r * Math.sin(a),
      ];
    });
  const profile =
    rings > 1
      ? [
          [0, 0.4],
          [0.16, 0.52],
          [0.8, 0.5],
          [1, 0.3],
        ]
      : [
          [0, 0.5],
          [1, 0.4],
        ];
  loft(
    out,
    'column',
    profile.map(([t, r]) => at(t, r)),
    color,
    { cap: false },
  );
}

function supports(out, options) {
  for (const { top, legs } of site.pairs)
    for (const { foot, color } of legs) {
      // The two heads of a pair stand side by side just under the box.
      const [dx, dz] = [foot[0] - top[0], foot[2] - top[1]],
        h = Math.hypot(dx, dz);
      leg(
        out,
        foot,
        [top[0] + (dx / h) * 0.36, table.soffit + 0.15, top[1] + (dz / h) * 0.36],
        paint[color],
        options,
      );
    }
}

/** Dark lift core up to the box, a low dark plant room on the campus roof, and the red stair between them. */
function connectors(out) {
  const { core, plant, stair } = site;
  abox(out, 'metal', core.min, core.max, charcoal);
  abox(out, 'metal', plant.min, plant.max, charcoal);
  const { low, high, width, depth } = stair;
  const p = (end, y, z) => [end[0], end[1] + y * depth, end[2] + (z - 0.5) * width];
  const quad = (a, b, c, d) => quad4(out, 'column', a, b, c, d, red);
  // low is the south wall of the campus building, high lies inside the box.
  quad(p(high, 0, 1), p(low, 0, 1), p(low, 1, 1), p(high, 1, 1));
  quad(p(low, 0, 0), p(high, 0, 0), p(high, 1, 0), p(low, 1, 0));
  quad(p(high, 1, 1), p(low, 1, 1), p(low, 1, 0), p(high, 1, 0));
  quad(p(high, 0, 0), p(low, 0, 0), p(low, 0, 1), p(high, 0, 1));
  quad(p(high, 0, 0), p(high, 0, 1), p(high, 1, 1), p(high, 1, 0));
  quad(p(low, 0, 1), p(low, 0, 0), p(low, 1, 0), p(low, 1, 1));
}

function build(out, options) {
  connectors(out);
  supports(out, options);
  tabletop(out, options);
}

export const buildSkyline = outward((out) => build(out, levels.skyline));
export const buildDistrict = outward((out) => build(out, levels.district));
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
