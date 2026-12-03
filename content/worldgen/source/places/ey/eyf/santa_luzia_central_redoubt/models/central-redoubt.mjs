import { createRequire } from 'node:module';
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  turf: { slot: 'roof', graph: 'earth_rammed', roughness: 1 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
};
const stone = rgb('a19882'),
  stoneShade = rgb('837865'),
  dress = rgb('c4b893');
const coping = rgb('aea58a'),
  pebbles = rgb('786d60'),
  steps = rgb('958976');
const sward = rgb('788950'),
  lime = rgb('d9c081');
const tint = (c, v) => c.map((n) => n * v);
const mix = (a, b, t) => a + (b - a) * t;
const { deckY, observedCrestInset: inset, northEntry, stairwell } = site;
const x0 = -22.72,
  x1 = 25.36,
  z0 = -26.44,
  z1 = 17.83;
const roof = [x0 + inset, z0 + inset, x1 - inset, z1 - inset];
const [lx, nz, rx, sz] = roof;
const yFloor = -1.15;
const railY = deckY + 0.68;
const ring = outwardRing([
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]);
const corners = [
  [lx + 0.53, nz + 0.46],
  [rx - 0.48, nz + 0.46],
  [rx - 0.48, sz - 0.69],
  [lx + 0.56, sz - 0.69],
];
const profile = [
  [yFloor, 0, 'rubble', stoneShade],
  [0.28, 0, 'rubble', stone],
  [deckY - 0.59, -inset, 'ashlar', dress],
  [deckY - 0.2, -inset - 0.04, 'ashlar', coping],
  [deckY, -inset - 0.03],
];
const well = stairwell.bounds;
const patch = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const point = ([x, z], y) => [x, y, z];

function tile(out, slot, poly, y, color, holes = [], upward = true) {
  const pts = [...poly],
    indices = [];
  for (const hole of holes) {
    indices.push(pts.length);
    pts.push(...hole);
  }
  const t = earcut(pts.flat(), indices, 2);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => point(pts[k], y));
    const facing = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    tri(out, slot, a, ...(facing > 0 === upward ? [b, c] : [c, b]), color);
  }
}
function wall(out, F, start, end, detail, side) {
  const width = end - start;
  const n = detail >= 2 ? Math.ceil(width / (detail === 2 ? 9.5 : 6.3)) : 1;
  for (let k = 0; k < n; k++) {
    const a = mix(start, end, k / n),
      b = mix(start, end, (k + 1) / n);
    for (let i = 0; i < profile.length - 1; i++) {
      const [y0, z0, slot, col] = profile[i],
        [y1, z1] = profile[i + 1];
      const shade = 1 + 0.06 * Math.sin(side * 4.17 + k * 5.2);
      const set = (y, u) =>
        (u / F.length - 0.5) * -2 * inset * Math.max(0, (y - 0.28) / (deckY - 0.28));
      const p = (u, y, d) => F.P(u + set(y, u), y, d);
      quad4(out, slot, p(a, y0, z0), p(b, y0, z0), p(b, y1, z1), p(a, y1, z1), tint(col, shade));
    }
  }
}
function entry(out, F, detail) {
  const u = F.length - (northEntry.start[0] - x0);
  const half = northEntry.width / 2;
  const span = half + 0.48;
  wall(out, F, 0, u - half, detail, 0);
  wall(out, F, u + half, F.length, detail, 0);
  const y = northEntry.sillY + 1.56;
  const rise = northEntry.clearHeight - y;
  const n = [5, 9, 12, 16][detail];
  const arc = roundArch(half, n).map(([x, z]) => [x, z * (rise / half)]);
  const start = 0.08,
    end = -(Math.abs(northEntry.end[1] - northEntry.start[1]) + 1.1);
  const p = (x, y, d) => F.P(u + x, y, d);
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, h] = arc[i],
      [b, j] = arc[i + 1];
    quad4(
      out,
      'rubble',
      p(a, y + h, 0),
      p(b, y + j, 0),
      p(b, deckY, -inset),
      p(a, deckY, -inset),
      stone,
    );
    quad4(
      out,
      'rubble',
      p(a, y + h, end),
      p(b, y + j, end),
      p(b, y + j, start),
      p(a, y + h, start),
      stoneShade,
    );
    const outer = (x, h) => p(x * 1.17, y + h * 1.2 + 0.04, start + 0.046);
    quad4(
      out,
      'ashlar',
      p(a, y + h, start),
      p(b, y + j, start),
      outer(b, j),
      outer(a, h),
      tint(dress, 1 + 0.04 * Math.cos(i * 3.17)),
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * half;
    const a = p(x, yFloor, end),
      b = p(x, yFloor, start),
      c = p(x, y, start),
      d = p(x, y, end);
    if (sign > 0) quad4(out, 'rubble', a, b, c, d, stoneShade);
    else quad4(out, 'rubble', b, a, d, c, stoneShade);
    const center = sign * (half + 0.16);
    fbox(
      out,
      'ashlar',
      F,
      u + center - 0.17,
      u + center + 0.17,
      yFloor,
      y + 0.026,
      -0.09,
      0.16,
      dress,
    );
  }
  fbox(
    out,
    'ashlar',
    F,
    u - span - 0.21,
    u + span + 0.21,
    deckY - 0.42,
    deckY - 0.21,
    -inset - 0.06,
    -inset + 0.12,
    coping,
  );
  if (detail > 0)
    fbox(
      out,
      'ashlar',
      F,
      u - 0.18,
      u + 0.18,
      northEntry.clearHeight,
      northEntry.clearHeight + 0.34,
      0.112,
      0.23,
      dress,
    );
}
function bank(out, x0, z0, x1, z1, toward, detail) {
  const width = x1 - x0,
    height = z1 - z0,
    n = detail < 2 ? 1 : 3;
  const grade = ([x, z]) =>
    deckY +
    0.05 +
    0.53 *
      (toward === 'north'
        ? (z1 - z) / height
        : toward === 'south'
          ? (z - z0) / height
          : toward === 'west'
            ? (x1 - x) / width
            : (x - x0) / width);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = patch(mix(x0, x1, i / n), z0, mix(x0, x1, (i + 1) / n), z1);
    const color = tint(sward, 1 + 0.075 * Math.sin(x0 * 1.71 + z0 * 2.31 + i * 2.9));
    quad4(
      out,
      'turf',
      point(a, grade(a)),
      point(d, grade(d)),
      point(c, grade(c)),
      point(b, grade(b)),
      color,
    );
  }
}
function terrace(out, detail) {
  const [a, b, c, d] = well;
  const opening = patch(a, b, c, d);
  tile(out, 'paving', patch(...roof), deckY, pebbles, [opening]);
  tile(out, 'rubble', patch(...roof), deckY - 0.42, stoneShade, [opening], false);
  // The mapped passage turns sideways behind the outer vault.
  abox(out, 'rubble', [-1.0, yFloor, -17.22], [4.3, deckY - 0.4, -16.7], stoneShade, {
    bottom: false,
  });
  for (const [x, z, X, Z, side] of [
    [lx + 0.4, sz - 3.7, lx + 13.7, sz - 0.35, 'south'],
    [lx + 14.2, sz - 3.7, lx + 25.3, sz - 0.35, 'south'],
    [lx + 25.8, sz - 3.7, rx - 0.4, sz - 0.35, 'south'],
    [lx + 0.42, nz + 0.7, lx + 3.25, sz - 4.05, 'west'],
    [rx - 3.7, nz + 0.8, rx - 0.42, nz + 12.9, 'east'],
    [rx - 3.7, nz + 13.28, rx - 0.42, sz - 4, 'east'],
    [lx + 0.75, nz + 0.45, rx - 0.75, nz + 2.16, 'north'],
  ])
    bank(out, x, z, X, Z, side, detail);
  for (const [X0, Z0, X1, Z1] of [
    [lx, nz, rx, nz + 0.32],
    [lx, sz - 0.31, rx, sz],
    [lx, nz + 0.34, lx + 0.32, sz - 0.31],
    [rx - 0.32, nz + 0.34, rx, sz - 0.31],
  ]) {
    abox(out, 'ashlar', [X0, deckY - 0.05, Z0], [X1, railY, Z1], dress, { bottom: false });
    abox(
      out,
      'ashlar',
      [X0 - 0.025, railY, Z0 - 0.025],
      [X1 + 0.025, railY + 0.11, Z1 + 0.025],
      coping,
      { bottom: false },
    );
  }
}
function stairs(out, detail) {
  const [a, b, c, d] = well;
  const y0 = stairwell.floorAtBottom,
    len = stairwell.treadRun;
  const n = detail === 0 ? 8 : detail === 1 ? 16 : 24;
  abox(out, 'paving', [a, deckY - 0.22, b], [c, deckY, d - len + 0.015], pebbles, {
    bottom: false,
  });
  for (let i = 0; i < n; i++) {
    const s = d - b - len + b + (i * len) / n,
      e = s + len / n + 0.006;
    const y = mix(deckY, y0, (i + 1) / n);
    abox(out, 'paving', [a, yFloor, s], [c, y, e], tint(steps, 1 + 0.045 * Math.sin(i * 6.93)), {
      bottom: false,
    });
  }
  for (const [x, X] of [
    [a - 0.19, a],
    [c, c + 0.19],
  ]) {
    abox(out, 'lime', [x, yFloor, b], [X, deckY + 0.71, d], lime, { bottom: false });
    if (detail > 0)
      abox(
        out,
        'ashlar',
        [x - 0.045, deckY + 0.7, b - 0.03],
        [X + 0.03, deckY + 0.83, d + 0.03],
        coping,
        { bottom: false },
      );
  }
  abox(
    out,
    'ashlar',
    [a - 0.18, deckY - 0.055, b - 0.15],
    [c + 0.18, deckY + 0.061, b + 0.29],
    dress,
    { bottom: false },
  );
}
function sentry(out, [x, z], detail, index) {
  const count = detail === 0 ? 5 : detail === 1 ? 6 : 8;
  const layers = [
    [0.39, deckY - 1.02],
    [0.69, deckY - 0.67],
    [0.85, deckY - 0.38],
    [0.85, deckY + 2.17],
    [0.99, deckY + 2.24],
    [0.93, deckY + 2.38],
    [0.51, deckY + 2.93],
    [0.06, deckY + 3.2],
  ];
  const p = (r, y, i) => {
    const t = -(i / count) * Math.PI * 2 + 0.25 + index * 0.18;
    return [x + r * Math.cos(t), y, z + r * Math.sin(t)];
  };
  for (let i = 0; i < layers.length - 1; i++) {
    const [r, y] = layers[i],
      [R, Y] = layers[i + 1],
      col = i === 5 ? coping : dress;
    for (let j = 0; j < count; j++)
      quad4(out, 'ashlar', p(r, y, j), p(r, y, j + 1), p(R, Y, j + 1), p(R, Y, j), col);
  }
  const [r, y] = layers.at(-1);
  for (let j = 0; j < count; j++)
    tri(out, 'ashlar', p(r, y, j), p(r, y, j + 1), [x, y + 0.12, z], dress);
  if (detail > 1) {
    const h = deckY + 0.95;
    abox(out, 'rubble', [x - 0.065, h, z + 0.837], [x + 0.065, h + 0.45, z + 0.875], stoneShade, {
      bottom: false,
    });
  }
}
function build(out, detail) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if (a[1] === z0 && b[1] === z0) entry(out, F, detail);
    else wall(out, F, 0, F.length, detail, i + 1);
  }
  terrace(out, detail);
  stairs(out, detail);
  for (const [i, corner] of corners.entries()) sentry(out, corner, detail, i);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
