import {
  beam,
  beamPath,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.32 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.53, metallic: 0.37 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  verge: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
};
const steel = rgb('8b9fa9');
const rib = rgb('94a8b1');
const cool = rgb('768b96');
const dark = rgb('4d585e');
const granite = rgb('9a8a72');
const graniteCap = rgb('ab9c84');
const plaque = rgb('cbc6ba');
const asphalt = rgb('6b6c69');
const walk = rgb('a9a79e');

const { bridge } = controls;
const [lower, upper] = bridge.decks;

/** Metres along a deck, metres to its east side, height above the sea. */
function frame({ path, profile }) {
  const [[x, z], [u, v]] = path;
  const length = Math.hypot(u - x, v - z);
  const ax = (u - x) / length,
    az = (v - z) / length;
  const height = (t) => {
    const i = Math.max(
      1,
      profile.findIndex(([end], n) => n > 0 && t <= end),
    );
    const [a, ya] = profile[i - 1],
      [b, yb] = profile[i];
    return ya + ((yb - ya) * (t - a)) / (b - a);
  };
  const at = (t, e, y) => [x + ax * t + az * e, y, z + az * t - ax * e];
  return { start: profile[0][0], end: profile.at(-1)[0], height, at };
}
const F = frame(lower),
  U = frame(upper);
const lowerDeckAt = F.height(90);

/** A bar without end faces: its ends sit inside other members or masonry. */
function bar(out, slot, a, b, width, depth, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (center) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) =>
      center.map((n, i) => n + (across[i] * u * width) / 2 + (other[i] * v * depth) / 2),
    );
  loft(out, slot, [ring(a), ring(b)], color, { cap: false });
}

/** A block in a deck frame, straight or battered: `top` holds its upper [e0, e1, t0, t1]. */
function block(out, slot, [e0, e1], [y0, y1], [t0, t1], color, top = [e0, e1, t0, t1], f = U) {
  const ring = ([a, b, s, t], y) => [f.at(s, a, y), f.at(t, a, y), f.at(t, b, y), f.at(s, b, y)];
  loft(out, slot, [ring([e0, e1, t0, t1], y0), ring(top, y1)], color);
}

const spread = (from, to, count) =>
  Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
const mix = (a, b, v) => a.map((x, i) => x + (b[i] - x) * v);

function slab(out, f, { width, thickness, profile: all }, color, lod) {
  const w = width / 2;
  // Two straight grades are enough for the skyline.
  const profile = lod || all.length < 4 ? all : [all[0], all[2], all.at(-1)];
  for (let i = 1; i < profile.length; i++) {
    const [s, ys] = profile[i - 1],
      [t, yt] = profile[i];
    const p = (end, e, drop) => f.at(end ? t : s, e, (end ? yt : ys) - drop);
    quad4(out, 'deck', p(0, w, 0), p(0, -w, 0), p(1, -w, 0), p(1, w, 0), color);
    quad4(out, 'deck', p(1, w, thickness), p(1, -w, thickness), p(0, -w, thickness), p(0, w, thickness), dark);
    quad4(out, 'iron', p(0, -w, 0), p(0, -w, thickness), p(1, -w, thickness), p(1, -w, 0), steel);
    quad4(out, 'iron', p(1, w, 0), p(1, w, thickness), p(0, w, thickness), p(0, w, 0), steel);
  }
  for (const [t, sign] of [
    [f.start, 1],
    [f.end, -1],
  ]) {
    const y = f.height(t);
    const p = (e, drop) => f.at(t, e * sign, y - drop);
    quad4(out, 'iron', p(w, 0), p(w, thickness), p(-w, thickness), p(-w, 0), dark);
  }
}

// The arch: two ribs whose planes lean outward towards the feet.
const arch = bridge.arch;
const low = (s) => arch.foot + 4 * arch.rise * s * (1 - s);
const high = (s) =>
  low(s) + arch.crownDepth + (arch.endDepth - arch.crownDepth) * Math.abs(2 * s - 1) ** 1.3;
const crown = high(0.5);
const halfWidth = (y) =>
  arch.crownHalfWidth +
  ((arch.footHalfWidth - arch.crownHalfWidth) * (crown - y)) / (crown - arch.foot);
const along = (s) => arch.start + arch.span * s;
const chord = (s, side, top) => {
  const y = top ? high(s) : low(s);
  return U.at(along(s), side * halfWidth(y), y);
};

function archRibs(out, lod) {
  const n = [7, 12, 22, 22][lod];
  const stations = spread(0, 1, n);
  for (const side of [-1, 1]) {
    const fine = lod < 2 ? stations : spread(0, 1, n * 2);
    beamPath(out, 'iron', fine.map((s) => chord(s, side, false)), 0.62, 0.95, rib);
    beamPath(out, 'iron', fine.map((s) => chord(s, side, true)), 0.62, 0.8, rib);
    for (const [i, s] of stations.entries()) {
      if (lod || i === 0 || i === n)
        bar(out, 'iron', chord(s, side, false), chord(s, side, true), 0.42, 0.42, steel);
      if (i === n) continue;
      const next = stations[i + 1];
      // At a distance one falling diagonal in each half is what the eye keeps of the web.
      if (lod > 0 || s < 0.5)
        bar(out, 'iron', chord(s, side, true), chord(next, side, false), 0.36, 0.36, steel);
      if (lod > 0 || s >= 0.5)
        bar(out, 'iron', chord(s, side, false), chord(next, side, true), 0.36, 0.36, cool);
    }
  }
  if (!lod) return;
  for (let i = 1; i < n; i++) {
    const s = stations[i],
      next = stations[i + 1];
    for (const top of lod === 1 ? [false] : [false, true]) {
      bar(out, 'iron', chord(s, -1, top), chord(s, 1, top), 0.3, 0.32, cool);
      if (lod < 2) continue;
      bar(out, 'iron', chord(s, -1, top), chord(next, 1, top), 0.18, 0.2, cool);
      if (lod === 3) bar(out, 'iron', chord(s, 1, top), chord(next, -1, top), 0.18, 0.2, cool);
    }
    if (lod === 3 && high(s) < 58) {
      bar(out, 'iron', chord(s, -1, false), chord(s, 1, true), 0.18, 0.2, cool);
      bar(out, 'iron', chord(s, 1, false), chord(s, -1, true), 0.18, 0.2, cool);
    }
  }
}

/** A flat lattice strut of two posts between a lower and an upper pair of points. */
function lattice(out, [a, b], [c, d], bays, post, web, lod) {
  if (!lod) {
    bar(out, 'iron', mix(a, b, 0.5), mix(c, d, 0.5), 0.75, 0.6, steel);
    return;
  }
  bar(out, 'iron', a, c, post, post, steel);
  bar(out, 'iron', b, d, post, post, steel);
  for (let i = 0; i < bays; i++) {
    const q = i / bays,
      r = (i + 1) / bays;
    bar(out, 'iron', mix(a, c, q), mix(b, d, r), web, web, cool);
    if (lod === 3) bar(out, 'iron', mix(b, d, q), mix(a, c, r), web, web, cool);
  }
}

const trussDepth = 5.4;
const trussHalf = 3.3;
const trussBottom = (t) => U.height(t) - trussDepth;
const trussTop = (t) => U.height(t) - upper.thickness - 0.18;
const hangerStations = [0.2, 0.4, 0.6, 0.8];

function hangersAndColumns(out, lod) {
  if (!lod)
    for (const s of hangerStations)
      bar(out, 'iron', U.at(along(s), 0, lowerDeckAt), U.at(along(s), 0, low(s)), 0.9, 0.9, steel);
  for (const side of [-1, 1]) {
    for (const s of lod ? hangerStations : []) {
      const t = along(s),
        half = 0.62,
        ds = half / arch.span;
      const foot = (d) => {
        const y = lowerDeckAt + 1.5;
        return U.at(t + d, side * 4.35, y);
      };
      lattice(
        out,
        [foot(-half), foot(half)],
        [chord(s - ds, side, false), chord(s + ds, side, false)],
        [0, 3, 9, 14][lod],
        0.26,
        0.11,
        lod,
      );
    }
    for (const s of [0.2, 0.8]) {
      const t = along(s),
        half = 0.8,
        ds = half / arch.span;
      lattice(
        out,
        [chord(s - ds, side, true), chord(s + ds, side, true)],
        [-half, half].map((d) => U.at(t + d, side * trussHalf, trussBottom(t + d))),
        [0, 2, 4, 5][lod],
        0.36,
        0.17,
        lod,
      );
    }
  }
}

// The upper truss runs from the abutments to where the arch takes its place under the deck.
const meet = (() => {
  let s = 0.2;
  while (high(s) < trussBottom(along(s))) s += 0.0005;
  return s;
})();
const trussEnds = [
  [4, along(meet)],
  [along(1 - meet), 394],
];
const supportStations = [
  ...bridge.northPiers.map((p) => p.at),
  (bridge.gateways[0].from + bridge.gateways[0].to) / 2,
  along(0.2),
  along(0.8),
  (bridge.gateways[1].from + bridge.gateways[1].to) / 2,
  (bridge.southPier.from + bridge.southPier.to) / 2,
];

function upperTruss(out, lod) {
  const panel = [32, 14, 7.6, 3.82][lod];
  const topPoints = upper.profile.map(([t]) => t);
  for (const side of [-1, 1]) {
    const p = (t, y) => U.at(t, side * trussHalf, y);
    if (lod)
      for (let i = 1; i < topPoints.length; i++) {
        const [a, b] = [topPoints[i - 1], topPoints[i]];
        bar(out, 'iron', p(a, trussTop(a)), p(b, trussTop(b)), 0.4, 0.36, steel);
      }
    for (const [from, to] of trussEnds) {
      const count = Math.round((to - from) / panel);
      const stations = spread(from, to, count);
      const line = [from, ...topPoints.filter((t) => lod && t > from && t < to), to];
      for (let i = 1; i < line.length; i++)
        beam(
          out,
          'iron',
          p(line[i - 1], trussBottom(line[i - 1])),
          p(line[i], trussBottom(line[i])),
          0.46,
          0.42,
          rib,
        );
      for (const [i, t] of stations.entries()) {
        if (lod >= 2) bar(out, 'iron', p(t, trussBottom(t)), p(t, trussTop(t)), 0.2, 0.2, cool);
        if (i === count) continue;
        const next = stations[i + 1];
        const thick = [0.4, 0.34, 0.26, 0.2][lod];
        bar(out, 'iron', p(t, trussBottom(t)), p(next, trussTop(next)), thick, thick, steel);
        if (lod) bar(out, 'iron', p(t, trussTop(t)), p(next, trussBottom(next)), thick, thick, steel);
      }
    }
    if (lod >= 2) {
      for (const t of supportStations)
        bar(out, 'iron', p(t, trussBottom(t) - 0.1), p(t, trussTop(t)), 0.7, 0.36, steel);
      // Short posts carry the deck on the arch until its crown touches the truss chord.
      const count = lod === 2 ? 8 : 16;
      for (const t of spread(...[along(meet), along(1 - meet)], count).slice(1, -1)) {
        const y = high((t - arch.start) / arch.span);
        if (trussTop(t) - y > 0.6)
          bar(out, 'iron', U.at(t, side * halfWidth(y), y), p(t, trussTop(t)), 0.24, 0.24, cool);
      }
    }
  }
  if (lod < 2) return;
  // Curved brackets carry the walkways beyond the trusses; frames tie the two trusses together.
  const count = lod === 2 ? 54 : 107;
  for (const [i, t] of spread(0.6, 407.6, count).entries()) {
    const y = U.height(t) - upper.thickness;
    for (const side of [-1, 1]) {
      const tip = U.at(t, side * (upper.width / 2 - 0.12), y - 0.08),
        root = U.at(t, side * trussHalf, y - 1.75),
        knee = U.at(t, side * (trussHalf + 0.62), y - 0.62);
      if (lod === 3) {
        bar(out, 'iron', root, knee, 0.14, 0.2, cool);
        bar(out, 'iron', knee, tip, 0.14, 0.2, cool);
      } else bar(out, 'iron', root, tip, 0.16, 0.22, cool);
    }
    const s = (t - arch.start) / arch.span;
    if (t < 6 || t > 393 || (s > meet && s < 1 - meet) || (lod === 3 && i % 2)) continue;
    const across = (side, v) => U.at(t, side * trussHalf, v);
    bar(out, 'iron', across(-1, trussBottom(t)), across(1, trussBottom(t)), 0.2, 0.22, cool);
    if (lod === 3) {
      bar(out, 'iron', across(-1, trussBottom(t)), across(1, trussTop(t)), 0.13, 0.13, cool);
      bar(out, 'iron', across(1, trussBottom(t)), across(-1, trussTop(t)), 0.13, 0.13, cool);
    }
  }
}

function ironTower(out, t, base, lod) {
  const top = trussBottom(t) - 0.2;
  const foot = { t: 2.85, e: 4.55 },
    head = { t: 1.7, e: trussHalf };
  const at = (v, st, se) =>
    U.at(
      t + st * (foot.t + (head.t - foot.t) * v),
      se * (foot.e + (head.e - foot.e) * v),
      base + (top - base) * v,
    );
  if (!lod) {
    for (const se of [-1, 1])
      for (const st of [-1, 1]) bar(out, 'iron', at(0, st, se), at(1, st, se), 0.75, 0.7, steel);
    return;
  }
  const corners = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ];
  const levels = spread(0, 1, [0, 2, 5, 5][lod]);
  for (const [st, se] of corners)
    bar(out, 'iron', at(0, st, se), at(1, st, se), 0.52, 0.52, steel);
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4];
    for (const [k, v] of levels.entries()) {
      if (lod > 1 || k === 1) bar(out, 'iron', at(v, ...a), at(v, ...b), 0.26, 0.34, cool);
      if (k === levels.length - 1) continue;
      const next = levels[k + 1];
      bar(out, 'iron', at(v, ...a), at(next, ...b), 0.2, 0.2, steel);
      if (lod > 1) bar(out, 'iron', at(v, ...b), at(next, ...a), 0.2, 0.2, steel);
    }
  }
}

const spring = 18.6;
const soffit = (e) => {
  // Segmental arch: 8 m wide, 0.85 m high above its springing.
  const half = 4,
    rise = 0.85,
    r = (half * half + rise * rise) / (2 * rise);
  return spring + rise - r + Math.sqrt(r * r - e * e);
};

function gateway(out, { from, to, land }, lod) {
  const top = bridge.gatewayTop;
  const shaft = top - 1.75;
  const middle = (from + to) / 2;
  for (const side of [-1, 1]) {
    const pair = (a, b) => (side < 0 ? [-b, -a] : [a, b]);
    if (lod) block(out, 'stone', pair(4, 8.3), [-1, 13.6], [from - 0.4, to + 0.4], granite);
    block(out, 'stone', pair(4, lod ? 7.55 : 8), [lod ? 13.6 : -1, shaft], [from, to], granite, [
      ...pair(4, 7.25),
      from,
      to,
    ]);
  }
  // The roadway deck runs on through the passage over solid masonry.
  block(out, 'stone', [-4, 4], [-1, lowerDeckAt - 0.38], [from, to], granite);
  const steps = [1, 4, 8, 10][lod];
  const points = spread(-4, 4, steps);
  for (let i = 0; i < steps; i++) {
    const a = points[i],
      b = points[i + 1];
    const p = (t, e, y) => U.at(t, e, y);
    quad4(out, 'stone', p(from, a, soffit(a)), p(from, b, soffit(b)), p(to, b, soffit(b)), p(to, a, soffit(a)), granite);
    quad4(out, 'stone', p(to, a, soffit(a)), p(to, b, soffit(b)), p(to, b, shaft), p(to, a, shaft), granite);
    quad4(out, 'stone', p(from, b, soffit(b)), p(from, a, soffit(a)), p(from, a, shaft), p(from, b, shaft), granite);
    if (lod === 3)
      for (const t of [from, to])
        bar(out, 'stone', p(t, a, soffit(a) + 0.42), p(t, b, soffit(b) + 0.42), 0.16, 0.8, graniteCap);
  }
  if (lod) block(out, 'stone', [-7.65, 7.65], [shaft, shaft + 0.75], [from - 0.4, to + 0.4], graniteCap);
  const lip = lod ? shaft + 0.75 : shaft;
  block(out, 'stone', [-8.05, 8.05], [lip, top], [from - 0.8, to + 0.8], graniteCap);
  const face = land < 0 ? from : to;
  const proud = (d) => (land < 0 ? [face - d, face] : [face, face + d]);
  if (lod) block(out, 'verge', [-3.2, 3.2], [20.75, 22.85], proud(0.14), plaque);
  if (lod === 3) {
    // The raised border of the name plate.
    for (const [e, y] of [
      [[-3.35, 3.35], [22.6, 22.95]],
      [[-3.35, 3.35], [20.65, 21]],
      [[-3.35, -3], [21, 22.6]],
      [[3, 3.35], [21, 22.6]],
    ])
      block(out, 'verge', e, y, proud(0.26), plaque);
  }
  if (lod > 1)
    for (const e of [-4.55, 4.55])
      for (const t of [-2.85, 2.85])
        block(out, 'stone', [e - 0.6, e + 0.6], [top, top + 0.35], [middle + t - 0.6, middle + t + 0.6], graniteCap);
}

function masonry(out, lod) {
  for (const g of bridge.gateways) gateway(out, g, lod);
  const s = bridge.southPier;
  block(out, 'stone', [-6.2, 6.2], [s.bottom, s.top - (lod ? 1.1 : 0)], [s.from - 0.35, s.to + 0.35], granite, [
    -5.75,
    5.75,
    s.from,
    s.to,
  ]);
  if (lod) block(out, 'stone', [-6.2, 6.2], [s.top - 1.1, s.top], [s.from - 0.45, s.to + 0.45], graniteCap);
  for (const { at: t, bottom } of bridge.northPiers) {
    const top = trussBottom(t) - 0.22;
    block(out, 'stone', [-5.3, 5.3], [bottom, top - (lod ? 0.9 : 0)], [t - 2.6, t + 2.6], granite, [
      -4.2,
      4.2,
      t - 1.6,
      t + 1.6,
    ]);
    if (lod) block(out, 'stone', [-4.6, 4.6], [top - 0.9, top], [t - 2, t + 2], graniteCap);
  }
  const y = U.height(0) - upper.thickness - 0.02;
  block(out, 'stone', [-5.1, 5.1], [40, y], [-3, 4.6], granite);
  const { outline, bottom, top } = bridge.southAbutment;
  extrude(withFootprintCaps(out), 'stone', outline, bottom, top, granite);
}

function lowerGirders(out, lod) {
  // Both ends sit inside the masonry of the gateways.
  const from = 0.2,
    to = 170.6;
  const y = (t, d) => F.height(t) + d;
  const bays = [0, 14, 36, 72][lod];
  const stations = lod ? spread(from, to, bays) : [from, to];
  for (const side of [-1, 1]) {
    const p = (t, d) => F.at(t, side * 4.12, y(t, d));
    for (const [d, w, h] of lod
      ? [
          [1.5, 0.3, 0.2],
          [-0.12, 0.14, 0.4],
          [-1.35, 0.36, 0.26],
        ]
      : [
          [0, 0.3, 1.9],
        ])
      bar(out, 'iron', p(from, d), p(to, d), h, w, steel);
    for (let i = 0; lod && i < bays; i++) {
      const [a, b] = [stations[i], stations[i + 1]];
      const web = [0, 0.2, 0.14, 0.09][lod];
      bar(out, 'iron', p(a, -1.35), p(b, 1.5), web, web, cool);
      if (lod > 1) bar(out, 'iron', p(a, 1.5), p(b, -1.35), web, web, cool);
      if (lod === 3 || (lod === 2 && i % 2 === 0))
        bar(out, 'iron', p(a, -1.35), p(a, 1.5), 0.14, 0.14, steel);
    }
  }
  if (lod < 2) return;
  for (const t of spread(from, to, lod === 2 ? 18 : 36)) {
    const cross = (side) => F.at(t, side * 4.05, y(t, -0.95));
    bar(out, 'iron', cross(-1), cross(1), 0.24, 0.9, cool);
  }
  for (const side of [-1, 1]) {
    // Narrow pavements beside the roadway, also through both gateways.
    const strip = (t, e) => F.at(t, side * e, y(t, 0.12));
    const [a, b] = side < 0 ? [3.95, 2.85] : [2.85, 3.95];
    quad4(out, 'verge', strip(F.start, b), strip(F.start, a), strip(F.end, a), strip(F.end, b), walk);
    const edge = (t, h) => F.at(t, side * 2.85, y(t, h));
    if (side > 0)
      quad4(out, 'verge', edge(F.start, 0.12), edge(F.start, 0), edge(F.end, 0), edge(F.end, 0.12), walk);
    else
      quad4(out, 'verge', edge(F.end, 0.12), edge(F.end, 0), edge(F.start, 0), edge(F.start, 0.12), walk);
  }
}

function upperRailings(out, lod) {
  const lines = upper.profile;
  const count = lod === 2 ? 70 : 136;
  for (const side of [-1, 1]) {
    const p = (t, d) => U.at(t, side * (upper.width / 2 - 0.14), U.height(t) + d);
    // On the east side the southern square opens onto the deck beside the abutment.
    const ends = [0.2, ...lines.slice(1, -1).map(([t]) => t), side > 0 ? 403 : 412];
    for (const d of lod < 3 ? [1.08] : [0.12, 0.6, 1.08])
      for (let i = 1; i < ends.length; i++)
        beam(out, 'iron', p(ends[i - 1], d), p(ends[i], d), 0.07, 0.07, steel);
    for (const t of lod > 1 ? spread(ends[0] + 0.05, ends.at(-1) - 0.05, count) : [])
      beam(out, 'iron', p(t, 0), p(t, 1.08), 0.08, 0.08, cool);
    // Paler walkways on both sides of the tracks.
    for (let i = 1; i < lines.length; i++) {
      const [s, t] = [lines[i - 1][0], lines[i][0]];
      const q = (at, e) => U.at(at, side * e, U.height(at) + 0.045);
      const [a, b] = side < 0 ? [4.95, 3.2] : [3.2, 4.95];
      quad4(out, 'verge', q(s, b), q(s, a), q(t, a), q(t, b), walk);
    }
  }
}

function tramway(out, lod) {
  if (lod < 2) return;
  const lines = upper.profile;
  for (const e of [-2.28, -0.84, 0.84, 2.28])
    for (let i = 1; i < lines.length; i++) {
      const p = (t) => U.at(t, e, U.height(t) + 0.03);
      bar(out, 'steel', p(lines[i - 1][0]), p(lines[i][0]), 0.07, 0.07, dark);
    }
  // Masts stand on the downstream side only; one arm reaches over both tracks.
  const p = (t, e, d) => U.at(t, e, U.height(t) + d);
  const masts = spread(10, 398, 17);
  for (const t of masts) {
    beam(out, 'iron', p(t, -4.85, 0), p(t, -4.85, 6.6), 0.2, 0.2, steel);
    beam(out, 'iron', p(t, -4.85, 6.55), p(t, 2.5, 5.75), 0.12, 0.14, steel);
    if (lod === 3) {
      beam(out, 'iron', p(t, 2.5, 5.85), p(t, 2.5, 4.55), 0.1, 0.1, steel);
      bar(out, 'iron', p(t, -4.85, 5.4), p(t, -2.6, 6.28), 0.07, 0.07, cool);
    }
  }
  if (lod < 3) return;
  for (const e of [-1.56, 1.56])
    for (let i = 1; i < masts.length; i++)
      bar(out, 'iron', p(masts[i - 1], e, 5.2), p(masts[i], e, 5.2), 0.035, 0.035, dark);
}

function build(out, lod) {
  slab(out, F, lower, asphalt, lod);
  slab(out, U, upper, asphalt, lod);
  archRibs(out, lod);
  hangersAndColumns(out, lod);
  upperTruss(out, lod);
  masonry(out, lod);
  for (const g of bridge.gateways)
    ironTower(out, (g.from + g.to) / 2, bridge.gatewayTop + (lod > 1 ? 0.35 : 0), lod);
  ironTower(out, (bridge.southPier.from + bridge.southPier.to) / 2, bridge.southPier.top, lod);
  lowerGirders(out, lod);
  if (lod) upperRailings(out, lod);
  tramway(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
