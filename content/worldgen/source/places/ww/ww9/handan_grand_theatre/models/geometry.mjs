import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { footing, lowerRim, outline, podium, terraceLevel } from './plan.mjs';

export const surfaces = {
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.68 },
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
};
const tint = Object.fromEntries(
  Object.entries({
    roof: 'c8cdce',
    pearl: 'dadee0',
    cool: 'b7c0c4',
    shadow: 'a1acb0',
    seam: 'a1a9ae',
    wall: 'aba498',
    face: 'c3bdb1',
    stair: 'bab8b1',
    glazing: '657f8d',
    darkGlazing: '536b79',
    frame: '4a5d64',
    threshold: 'c9c7bd',
  }).map(([name, value]) => [name, rgb(value)]),
);
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const clamp = (f) => Math.min(1, Math.max(0, f));
const origin = [0, -6];
function position([x, z], r, y) {
  return [origin[0] + r * (x - origin[0]), y, origin[1] + r * (z - origin[1])];
}
function strips(points, count) {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length];
    const splits = count(a, b);
    return Array.from({ length: splits }, (_, j) => ({
      point: blend(a, b, j / splits),
      index: i,
      t: j / splits,
    }));
  });
}

function face(out, slot, p, q, r, s, toward, color) {
  const points = [p, q, r, s];
  const n = normalFor(p, q, r);
  const dot = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2];
  const normal = dot < 0 ? n.map((v) => -v) : n;
  quad(out, slot, points, normal, color);
}
const up = [0, 1, 0];
function facing(a, b) {
  return [(a[0] + b[0]) / 2 - origin[0], 0, (a[1] + b[1]) / 2 - origin[1]];
}
function shell(out, tier) {
  const splits = [1, 2, 5, 6][tier];
  const edges = strips(outline, () => splits);
  const profile = [
    [0.91, 7],
    [0.93, 10],
    [0.972, 15],
    [1, 18.3],
    [0.99, 21.8],
    [0.961, 25],
    [0.902, 29.4],
    [0.812, 34],
    [0.69, 38.2],
    [0.54, 41.55],
    [0.36, 43.6],
    [0.16, 44.34],
  ];
  const choice = [
    [0, 2, 3, 6, 8, 10],
    [0, 1, 2, 3, 5, 7, 8, 10, 11],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  ][tier];
  for (const [i, a] of edges.entries()) {
    const b = edges[(i + 1) % edges.length];
    const direction = facing(a.point, b.point);
    const isFront = direction[2] > 7;
    const shellColor = [tint.roof, tint.pearl, tint.roof, tint.cool][a.index % 4];
    for (const [j, index] of choice.slice(1).entries()) {
      const [d, y] = profile[choice[j]],
        [e, z] = profile[index];
      const p = position(a.point, d, y),
        q = position(b.point, d, y),
        r = position(b.point, e, z),
        s = position(a.point, e, z);
      const aperture = isFront && index <= 3;
      face(
        out,
        aperture ? 'glazing' : 'metal',
        p,
        q,
        r,
        s,
        index > 4 ? up : direction,
        aperture ? tint.glazing : shellColor,
      );
      if (tier >= 2 && index >= 4 && i % [1, 1, 2, 2][tier] === 0) {
        const lift = 0.034;
        const e0 = position(a.point, d + 0.0005, y + lift),
          e1 = position(b.point, d + 0.0005, y + lift);
        const f0 = position(a.point, e + 0.0005, z + lift),
          f1 = position(b.point, e + 0.0005, z + lift);
        if (index < 8)
          face(out, 'metal', e0, blend(e0, e1, 0.095), blend(f0, f1, 0.095), f0, up, tint.shadow);
      }
    }
    const [radius, flat] = profile[choice.at(-1)];
    let top = [
      position(a.point, radius, flat),
      position(b.point, radius, flat),
      position(origin, 0, 44.5),
    ];
    if (normalFor(...top)[1] < 0) top = [top[0], top[2], top[1]];
    out.addTriangle(
      'metal',
      'palette:#ffffff',
      top,
      normalFor(...top),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint.pearl,
    );
    if (tier >= 1 && isFront) {
      const y = 9.85,
        ey = 10.22;
      face(
        out,
        'trim',
        position(a.point, 0.932, y),
        position(b.point, 0.932, y),
        position(b.point, 0.936, ey),
        position(a.point, 0.936, ey),
        direction,
        tint.frame,
      );
      if (tier >= 2) {
        const mid = blend(a.point, b.point, 0.1);
        face(
          out,
          'trim',
          position(a.point, 0.914, 7),
          position(mid, 0.914, 7),
          position(mid, 0.974, 15),
          position(a.point, 0.974, 15),
          direction,
          tint.frame,
        );
      }
    }
  }
}
function terrace(out, tier) {
  const splits = [1, 2, 3, 4][tier];
  const edge = strips(podium, (a, b) =>
    Math.max(a[1], b[1]) >= 77 ? [1, 4, 6, 12][tier] : splits,
  );
  const count = [3, 6, 9, 12][tier];
  const extent = 0.19;
  const rim = ({ point, index, t }) => {
    const toe = lowerRim[index][Math.round(t * 12)];
    const blendT = clamp((point[1] - 58) / 22);
    return lerp(terraceLevel - 0.23, toe, blendT);
  };
  const height = (p, step) => lerp(rim(p), terraceLevel, step / count);
  for (const [i, a] of edge.entries()) {
    const b = edge[(i + 1) % edge.length];
    const direction = facing(a.point, b.point);
    const shape = (t, s, y) => position(t.point, s, y);
    face(
      out,
      'wall',
      shape(a, 1, footing),
      shape(b, 1, footing),
      shape(b, 1, rim(b)),
      shape(a, 1, rim(a)),
      direction,
      tint.wall,
    );
    for (let j = 0; j < count; j++) {
      const start = 1 - (j * extent) / count,
        end = 1 - ((j + 1) * extent) / count;
      const aY = height(a, j),
        bY = height(b, j),
        upperA = height(a, j + 1),
        upperB = height(b, j + 1);
      face(
        out,
        'paving',
        shape(a, start, aY),
        shape(b, start, bY),
        shape(b, end, bY),
        shape(a, end, aY),
        up,
        tint.stair,
      );
      face(
        out,
        'wall',
        shape(a, end, aY),
        shape(b, end, bY),
        shape(b, end, upperB),
        shape(a, end, upperA),
        direction,
        tint.face,
      );
    }
    let cap = [
      shape(a, 1 - extent, terraceLevel),
      shape(b, 1 - extent, terraceLevel),
      position(origin, 0, terraceLevel),
    ];
    if (normalFor(...cap)[1] < 0) cap = [cap[0], cap[2], cap[1]];
    out.addTriangle(
      'paving',
      'palette:#ffffff',
      cap,
      normalFor(...cap),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint.threshold,
    );
  }
}
function draw(out, tier) {
  terrace(out, tier);
  shell(out, tier);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
