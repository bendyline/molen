import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import map from '../native-map.json' with { type: 'json' };

export const surfaces = {
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.22 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
};
const [oxide, darker, bright, masonry, cap, paving, walk] = [
  '8e4537',
  '653329',
  '9e4c3a',
  '8e826b',
  'a79a7e',
  '686a67',
  '8c8b80',
].map(rgb);
const [firstBank] = map.banks;
const main = { start: firstBank - 0.25, end: firstBank + 30.38, spring: 1.16, crown: 13.17 };
const pier = 40.85;
const outlets = [
  { start: 41.76, end: 51.34, spring: 5.13, crown: 10.64 },
  { start: 52.11, end: 62.37, spring: 4.95, crown: 9.65 },
];
const deckStations = [
  [0, 13.6],
  [6.3, 13.66],
  [14, 13.8],
  [23.9, 14.06],
  [27.9, 13.72],
  [36.9, 12.71],
  [41.2, 12.12],
  [51.7, 10.96],
  [map.length, 9.89],
];
const ribs = [-3.92, -1.99, -0.05, 1.88, 3.82];
const between = (a, b, t) => a + (b - a) * t;
export const heading = -Math.atan2(map.along[1], map.along[0]);
const local = (u, y, v) => [u - map.length * 0.5, y, v];
const roadOutline = map.outline.slice(0, -1).map(([x, z]) => {
  const u = x * map.along[0] + z * map.along[1];
  const v = x * map.cross[0] + z * map.cross[1];
  const padding = Math.abs(u) > map.length * 0.5 - 0.4 ? Math.sign(u) * 0.14 : 0;
  return [u + padding, v];
});
export const replaceRoads = {
  length: map.length,
  width: 9.7,
  outline: roadOutline,
  deckEndpoints: [
    [-map.length * 0.5, 0],
    [map.length * 0.5, 0],
  ],
  deckHeights: [deckStations[0][1], deckStations.at(-1)[1]],
  deckProfile: deckStations.map(([u, y]) => local(u, y, 0)),
  bridgeFeatureIds: [map.map.pathId],
  includeConnectedApproaches: true,
};
function top(u) {
  for (let i = 1; i < deckStations.length; i++) {
    const [a, y] = deckStations[i - 1],
      [b, z] = deckStations[i];
    if (u <= b) return between(y, z, (u - a) / (b - a));
  }
  return deckStations.at(-1)[1];
}
const edge = (u, side) =>
  side < 0 ? between(-4.43, -5.3, u / map.length) : between(4.45, 3.65, u / map.length);
const rod = (out, a, b, thickness, depth = thickness, color = oxide) =>
  beam(out, 'paint', local(...a), local(...b), thickness, depth, color);
const path = (out, points, width, depth, color = oxide, closed = false) =>
  beamPath(
    out,
    'paint',
    points.map((p) => local(...p)),
    width,
    depth,
    color,
    closed,
  );
function block(out, a, b, lo, hi, west, east, color) {
  const ring = [
    [a, west],
    [a, east],
    [b, east],
    [b, west],
  ].map(([u, v]) => {
    const [x, , z] = local(u, 0, v);
    return [x, z];
  });
  extrude(withFootprintCaps(out), 'stone', ring, lo, hi, color);
}
function arcPoint(o, t, v, spread = 0) {
  const angle = t * Math.PI,
    middle = (o.start + o.end) / 2,
    radius = (o.end - o.start) / 2;
  return [
    middle - (radius + spread) * Math.cos(angle),
    o.spring + (o.crown - o.spring + spread * 0.78) * Math.sin(angle),
    v,
  ];
}
function arch(out, o, v, segments, thickness) {
  path(
    out,
    Array.from({ length: segments + 1 }, (_, i) => arcPoint(o, i / segments, v)),
    thickness,
    0.41,
    oxide,
  );
}
function spandrels(out, o, v, lod) {
  for (const direction of [-1, 1]) {
    for (const offset of [1.94, 3.89]) {
      const run = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 34,
          p = arcPoint(o, direction < 0 ? t : 1 - t, v, offset);
        if (p[0] < o.start + 0.52 || p[0] > o.end - 0.52) continue;
        const ceiling = top(p[0]) - 0.43;
        if (p[1] >= ceiling) {
          if (run.length) run.push([p[0], ceiling, p[2]]);
          break;
        }
        run.push(p);
      }
      if (run.length > 1) path(out, run, lod === 1 ? 0.25 : 0.18, 0.28, darker);
    }
    for (const t of lod >= 2 ? [0.09, 0.16, 0.23, 0.3, 0.38] : [0.16, 0.32]) {
      const p = arcPoint(o, direction < 0 ? t : 1 - t, v);
      const u = p[0];
      rod(out, p, [u, top(u) - 0.45, v], 0.14, 0.22, darker);
    }
  }
}
function circlet(out, x, y, v, r, segments, thickness) {
  path(
    out,
    Array.from({ length: segments }, (_, i) => {
      const a = (i * Math.PI * 2) / segments;
      return [x + r * Math.cos(a), y + r * Math.sin(a), v];
    }),
    thickness,
    thickness,
    bright,
    true,
  );
}
function deck(out, lod) {
  const at = (u, v, dy = 0) => local(u, top(u) + dy, v);
  const ribU = deckStations.map(([u]) => u);
  for (let i = 1; i < ribU.length; i++) {
    const a = ribU[i - 1],
      b = ribU[i];
    const aw = edge(a, -1),
      ae = edge(a, 1),
      bw = edge(b, -1),
      be = edge(b, 1);
    const dist = lod >= 1 ? 0.74 : 0;
    quad4(
      out,
      'deck',
      at(a, aw + dist),
      at(a, ae - dist),
      at(b, be - dist),
      at(b, bw + dist),
      paving,
    );
    for (const s of [-1, 1]) {
      const u = edge(a, s),
        v = edge(b, s);
      if (lod >= 1) {
        const p = [
          at(a, u, 0.09),
          at(b, v, 0.09),
          at(b, v - s * dist, 0.09),
          at(a, u - s * dist, 0.09),
        ];
        quad4(out, 'deck', ...(s > 0 ? p : p.toReversed()), walk);
        const face = [
          at(a, u - s * dist),
          at(a, u - s * dist, 0.09),
          at(b, v - s * dist, 0.09),
          at(b, v - s * dist),
        ];
        quad4(out, 'deck', ...(s > 0 ? face : face.toReversed()), walk);
      }
      const shell = [at(b, v, -0.5), at(a, u, -0.5), at(a, u, 0.1), at(b, v, 0.1)];
      quad4(out, 'paint', ...(s > 0 ? shell.toReversed() : shell), oxide);
    }
    quad4(out, 'paint', at(b, bw, -0.5), at(b, be, -0.5), at(a, ae, -0.5), at(a, aw, -0.5), darker);
  }
}
function rails(out, lod) {
  for (const sign of [-1, 1]) {
    const railAt = (u, h) => [u, top(u) + h, edge(u, sign) - sign * 0.09];
    for (const h of lod === 0 ? [1.17] : [0.18, 1.17]) {
      const row = deckStations.map(([u]) => railAt(u, h));
      path(out, row, lod === 0 ? 0.1 : 0.075, 0.095, oxide);
    }
    const spacing = [5.7, 1.72, 0.236, 0.154][lod];
    for (let u = 0.22; u < map.length - 0.22; u += spacing) {
      const strong = lod > 0 && Math.round(u / spacing) % (lod === 1 ? 3 : 7) === 0;
      rod(
        out,
        railAt(u, 0.1),
        railAt(u, strong ? 1.27 : 1.176),
        strong ? 0.078 : 0.046,
        strong ? 0.086 : 0.053,
      );
    }
    if (lod < 2) continue;
    const u = 23.8,
      y = top(u),
      v = railAt(u, 0)[2];
    rod(out, [u - 0.68, y + 0.13, v], [u - 0.68, y + 1.46, v], 0.105);
    rod(out, [u + 0.68, y + 0.13, v], [u + 0.68, y + 1.46, v], 0.105);
    circlet(out, u, y + 0.7, v, 0.51, lod === 2 ? 12 : 20, 0.045);
    for (let i = 0; i < (lod === 2 ? 4 : 8); i++) {
      const a = (i * Math.PI) / 4;
      rod(out, [u, y + 0.7, v], [u + 0.48 * Math.cos(a), y + 0.7 + 0.48 * Math.sin(a), v], 0.036);
    }
  }
}
function supports(out, lod) {
  const segments = [7, 11, 26, 44][lod];
  const mainRibs = lod === 0 ? [ribs[0], ribs[2], ribs[4]] : ribs;
  for (const v of mainRibs) {
    arch(out, main, v, segments, 0.48);
    if (lod >= 1) spandrels(out, main, v, lod);
  }
  const floodRibs = lod === 0 ? [ribs[0], ribs[4]] : lod === 1 ? [ribs[0], ribs[2], ribs[4]] : ribs;
  for (const o of outlets) for (const v of floodRibs) arch(out, o, v, [4, 7, 12, 20][lod], 0.28);
  for (const [start, end] of [
    [0.12, main.start + 0.1],
    [pier - 0.64, pier + 0.66],
    [51.34, 52.17],
    [62.11, map.length - 0.02],
  ]) {
    block(
      out,
      start,
      end,
      -0.77,
      top((start + end) * 0.5) - 0.4,
      Math.max(-4.55, edge(start, -1)) - 0.19,
      Math.min(4.38, edge(start, 1)) + 0.19,
      masonry,
    );
    if (lod >= 2) {
      block(out, end - 0.38, end + 0.06, top(end) - 0.69, top(end) + 0.57, -4.56, -3.97, cap);
      block(out, end - 0.38, end + 0.06, top(end) - 0.69, top(end) + 0.57, 3.6, 4.35, cap);
    }
  }
  if (lod < 1) return;
  for (const t of lod === 1
    ? [0.18, 0.37, 0.63, 0.82]
    : [0.08, 0.17, 0.27, 0.38, 0.5, 0.62, 0.73, 0.83, 0.92]) {
    const [u, y] = arcPoint(main, t, 0);
    rod(out, [u, y, -3.94], [u, y, 3.84], 0.18, 0.22, darker);
    if (lod >= 2)
      for (let i = 1; i < ribs.length; i++) {
        const p = arcPoint(main, t - 0.024, ribs[i - 1]),
          q = arcPoint(main, t + 0.024, ribs[i]);
        rod(out, p, q, 0.12, 0.14);
      }
  }
  for (const x of [main.start + 2.05, main.end - 2.08]) {
    for (const v of [ribs[0] - 0.04, ribs.at(-1) + 0.04]) {
      const y = top(x) - 1.78;
      circlet(out, x, y, v, 1.07, lod === 1 ? 12 : 24, 0.135);
      for (const sign of [-1, 1]) {
        path(
          out,
          [
            [x + sign * 0.86, y + 0.55, v],
            [x + sign * 1.23, y + 0.15, v],
            [x + sign * 1.6, y + 0.46, v],
            [x + sign * 1.9, top(x + sign * 1.9) - 0.43, v],
          ],
          0.1,
          0.13,
        );
      }
    }
  }
}
function build(out, lod) {
  supports(out, lod);
  deck(out, lod);
  rails(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
