import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { footing, outline, portal } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rib: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  wall: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.65 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
};
const tints = Object.fromEntries(
  Object.entries({
    bronze: '5e685d',
    dark: '4b584e',
    weathered: '68786c',
    rib: '738076',
    edge: '4a554e',
    roof: '97a298',
    roofDetail: '8d998e',
    parapet: '8b968b',
    base: 'a7a599',
    foot: '85877c',
    entry: 'd6d2c1',
    glass: '627b84',
    stone: 'bab8ae',
    frame: '688088',
  }).map(([name, s]) => [name, rgb(s)]),
);
const up = [0, 1, 0];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const at = ([x, z], r, y) => [x * r, y, z * r];
function face(out, slot, points, desired, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const d = n.reduce((sum, p, i) => sum + p * desired[i], 0);
  quad(out, slot, points, d < 0 ? n.map((v) => -v) : n, color);
}
function band(out, slot, a, b, r0, y0, r1, y1, color, upward = false) {
  const direction = upward ? up : [a[0] + b[0], 0, a[1] + b[1]];
  face(out, slot, [at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1)], direction, color);
}
function ring(tier) {
  return outline.flatMap((a, i) => {
    const b = outline[(i + 1) % outline.length];
    const splits = i === portal.edge ? [4, 4, 8, 12][tier] : [1, 3, 6, 9][tier];
    return Array.from({ length: splits }, (_, j) => ({
      a: mix(a, b, j / splits),
      b: mix(a, b, (j + 1) / splits),
      i,
      j,
      opening: i === portal.edge && j / splits >= portal.start && (j + 1) / splits <= portal.end,
    }));
  });
}
function shell(out, tier) {
  for (const { a, b, i, j, opening } of ring(tier)) {
    if (!opening) {
      band(out, 'stone', a, b, 0.98, footing, 0.98, 2.48, tints.foot);
      band(out, 'stone', a, b, 0.98, 2.48, 0.985, 5.8, tints.base);
    }
    const bay = [tints.bronze, tints.dark, tints.bronze, tints.weathered][(j + 2 * i) % 4];
    band(out, 'wall', a, b, 0.985, 5.8, 0.985, 31.66, bay);
    band(out, 'wall', a, b, 0.985, 31.66, 0.993, 32.24, tints.edge);
    band(out, 'rib', a, b, 0.993, 32.24, 0.993, 33.45, tints.parapet);
    band(out, 'roof', a, b, 0.993, 33.45, 0.85, 34.31, tints.roof, true);
    if (tier >= 1) {
      band(out, 'roof', a, b, 0.85, 34.31, 0.53, 35.33, tints.roofDetail, true);
      band(out, 'roof', a, b, 0.53, 35.33, 0.24, 35.46, tints.roof, true);
    } else band(out, 'roof', a, b, 0.85, 34.31, 0.24, 35.46, tints.roof, true);
    let cap = [at(a, 0.24, 35.46), at(b, 0.24, 35.46), [0, 35.5, 0]];
    if (normalFor(...cap)[1] < 0) cap = [cap[0], cap[2], cap[1]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      cap,
      normalFor(...cap),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tints.roof,
    );
    if (tier >= 1) {
      const q = mix(a, b, [0, 0.16, 0.17, 0.2][tier]);
      band(out, 'rib', a, q, 0.996, 5.92, 0.996, 31.78, tints.rib);
      if (tier >= 2) {
        face(
          out,
          'rib',
          [at(q, 0.985, 5.92), at(q, 0.996, 5.92), at(q, 0.996, 31.78), at(q, 0.985, 31.78)],
          [b[0] - a[0], 0, b[1] - a[1]],
          tints.edge,
        );
      }
    }
  }
}
function publicEntry(out, tier) {
  const outerA = outline[portal.edge],
    outerB = outline[(portal.edge + 1) % outline.length];
  const slices = [2, 4, 8, 12][tier];
  const treadCount = 3;
  const point = (s) => mix(outerA, outerB, lerp(portal.start, portal.end, s));
  const scale = (s) => [1, 0.986, 0.967, 0.949][s];
  const toe = (s) => {
    const p = Math.min(portal.toes.length - 2, Math.floor(s * (portal.toes.length - 1)));
    return lerp(portal.toes[p], portal.toes[p + 1], s * (portal.toes.length - 1) - p);
  };
  const level = (s, j) => lerp(toe(s), portal.threshold, j / treadCount);
  for (let i = 0; i < slices; i++) {
    const s = i / slices,
      t = (i + 1) / slices,
      a = point(s),
      b = point(t);
    const direction = [a[0] + b[0], 0, a[1] + b[1]];
    face(
      out,
      'stone',
      [at(a, 1, footing), at(b, 1, footing), at(b, 1, toe(t)), at(a, 1, toe(s))],
      direction,
      tints.foot,
    );
    for (let j = 0; j < treadCount; j++) {
      const p = level(s, j),
        q = level(t, j),
        u = level(s, j + 1),
        v = level(t, j + 1);
      face(
        out,
        'paving',
        [at(a, scale(j), p), at(b, scale(j), q), at(b, scale(j + 1), q), at(a, scale(j + 1), p)],
        up,
        tints.stone,
      );
      face(
        out,
        'stone',
        [
          at(a, scale(j + 1), p),
          at(b, scale(j + 1), q),
          at(b, scale(j + 1), v),
          at(a, scale(j + 1), u),
        ],
        direction,
        tints.entry,
      );
    }
    band(out, 'paving', a, b, 0.949, portal.threshold, 0.921, portal.threshold, tints.stone, true);
    band(out, 'glass', a, b, 0.921, portal.threshold, 0.921, 4.92, tints.glass);
    band(out, 'stone', a, b, 0.921, 4.92, 1, 4.92, tints.entry, true);
    band(out, 'stone', a, b, 1, 4.92, 1, 5.8, tints.entry);
    band(out, 'stone', a, b, 1, 5.8, 0.985, 5.8, tints.entry, true);
    if (tier >= 1) {
      const q = mix(a, b, 0.068);
      band(out, 'rib', a, q, 0.922, portal.threshold, 0.922, 4.92, tints.frame);
    }
  }
  for (const [i, p] of [point(0), point(1)].entries()) {
    const side =
      i === 0
        ? [outerA[0] - outerB[0], 0, outerA[1] - outerB[1]]
        : [outerB[0] - outerA[0], 0, outerB[1] - outerA[1]];
    face(
      out,
      'stone',
      [at(p, 0.921, footing), at(p, 0.98, footing), at(p, 0.985, 5.8), at(p, 0.921, 5.8)],
      side,
      tints.base,
    );
  }
}
function draw(out, tier) {
  shell(out, tier);
  publicEntry(out, tier);
}
export const buildSkyline = outward((out) => draw(out, 0));
export const buildDistrict = outward((out) => draw(out, 1));
export const buildStreet = outward((out) => draw(out, 2));
export const buildCloseup = outward((out) => draw(out, 3));
