import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  footing: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.98 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
};
const white = [0.842, 0.795, 0.69],
  cream = [0.764, 0.694, 0.579],
  earth = [0.463, 0.414, 0.35];
const dark = [0.11, 0.072, 0.047],
  darkWood = [0.227, 0.137, 0.082],
  cedar = [0.356, 0.218, 0.118],
  oak = [0.626, 0.398, 0.175];
const steel = [0.238, 0.319, 0.26],
  clay = [0.636, 0.254, 0.114],
  brick = [0.492, 0.221, 0.12];
const rnd = (i) => ((41 * i + 107 * (i % 13) + 33) % 157) / 156;
const tint = (c, t) => c.map((x) => x * t);
const mix = (a, b, t) => a + (b - a) * t;
const {
  frame: { offset, across, into },
  footprintUV,
  floor,
} = site;
const xz = (u, v) => [0, 1].map((i) => offset[i] + u * across[i] + v * into[i]);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const face = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const at = (f, [u, y], d) => f.P(u, floor + y, d);
const rect = (a, b, y, z) => [
  [a, y],
  [b, y],
  [b, z],
  [a, z],
];
const box = (out, slot, f, a, b, y, h, d0, d1, t) =>
  fbox(out, slot, f, a, b, floor + y, floor + h, d0, d1, t);
const pairs = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function up(out, slot, input, color, underside = false) {
  const [a, b, c] = input;
  const front = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const p = front >= 0 !== underside ? input : input.toReversed();
  if (p.length === 3) tri(out, slot, ...p, color);
  else quad4(out, slot, ...p, color);
}

function line(out, slot, f, a, b, depth, w, color) {
  const d = span(a, b),
    x = ((a[1] - b[1]) * w) / (2 * d),
    y = ((b[0] - a[0]) * w) / (2 * d);
  quad4(
    out,
    slot,
    at(f, [a[0] + x, a[1] + y], depth),
    at(f, [a[0] - x, a[1] - y], depth),
    at(f, [b[0] - x, b[1] - y], depth),
    at(f, [b[0] + x, b[1] + y], depth),
    color,
  );
}

function plane(out, slot, f, outline, holes, c, depth = 0) {
  const points = [outline, ...holes].flat(),
    idx = [];
  let k = outline.length;
  for (const h of holes) {
    idx.push(k);
    k += h.length;
  }
  const triangles = earcut(points.flat(), idx);
  for (let i = 0; i < triangles.length; i += 3)
    tri(out, slot, ...triangles.slice(i, i + 3).map((j) => at(f, points[j], depth)), c);
}

function shutter(out, frame, x, low, high, w, d, detail, turned = false) {
  const a = x - w / 2,
    b = x + w / 2;
  quad4(
    out,
    'wood',
    ...rect(a, b, low, high).map((p) => at(frame, p, d - 0.071)),
    tint(dark, 0.92 + rnd(Math.floor(x * 7)) * 0.15),
  );
  const rows = detail >= 3 ? 17 : detail >= 2 ? 12 : detail ? 4 : 0;
  const lip = turned ? 0.223 : 0.031,
    base = turned ? 0.06 : 0;
  quad4(
    out,
    'wood',
    at(frame, [a, low], d + base),
    at(frame, [b, low], d + lip),
    at(frame, [b, high], d + lip),
    at(frame, [a, high], d + base),
    darkWood,
  );
  if (detail) {
    for (let j = 1; j <= rows; j++) {
      const y = mix(low + 0.045, high - 0.045, j / (1 + rows));
      const h = detail >= 2 ? 0.018 : 0.028;
      quad4(
        out,
        'wood',
        at(frame, [a + 0.028, y - h], d + base + 0.009),
        at(frame, [b - 0.024, y - h], d + lip + 0.009),
        at(frame, [b - 0.024, y + h], d + lip + 0.015),
        at(frame, [a + 0.028, y + h], d + base + 0.015),
        tint(cedar, 0.84 + 0.22 * rnd(j + 4)),
      );
    }
    for (const y of [low, high - 0.048]) {
      const h = 0.05;
      quad4(
        out,
        'wood',
        at(frame, [a, y], d + base + 0.02),
        at(frame, [b, y], d + lip + 0.02),
        at(frame, [b, y + h], d + lip + 0.026),
        at(frame, [a, y + h], d + base + 0.026),
        cedar,
      );
    }
  }
}

function wingWall(out, frame, w, eave, columns, detail) {
  plane(out, 'wood', frame, rect(0, w, 0.31, eave), [], darkWood, -0.121);
  for (let i = 0; i < columns; i++) {
    const a = (i * w) / columns,
      b = ((i + 1) * w) / columns,
      middle = (a + b) * 0.5;
    for (const [j, [low, high]] of [
      [0.75, 2.71],
      [3.77, 5.41],
    ].entries()) {
      if (!detail) shutter(out, frame, middle, low, high, (b - a) * 0.79, 0.022, 0);
      else
        for (const [k, p] of [0.262, 0.738].entries()) {
          shutter(
            out,
            frame,
            mix(a, b, p),
            low,
            high,
            (b - a) * 0.421,
            0.015,
            detail,
            j === 1 && k === 0 && i % 3 === 1,
          );
        }
    }
    if (detail)
      for (const [b0, b1] of [
        [2.84, 3.12],
        [3.14, 3.64],
      ]) {
        line(out, 'wood', frame, [a + 0.13, b0], [b - 0.13, b1], 0.054, 0.036, cedar);
        line(out, 'wood', frame, [a + 0.13, b1], [b - 0.13, b0], 0.055, 0.036, cedar);
      }
  }
  for (const [low, high] of [
    [0.49, 0.58],
    [2.75, 2.84],
    [3.086, 3.18],
    [5.56, 5.67],
  ]) {
    if (detail) box(out, 'wood', frame, 0, w, low, high, -0.06, 0.087, tint(cedar, 0.94));
    else line(out, 'wood', frame, [0, low], [w, low], 0.031, high - low, cedar);
  }
  for (let i = 0; i <= columns; i++) {
    const u = Math.min(w - 0.059, Math.max(0.059, (i * w) / columns));
    if (detail)
      box(
        out,
        'metal',
        frame,
        u - 0.053,
        u + 0.053,
        0.18,
        eave - 0.12,
        -0.03,
        0.19,
        tint(steel, 0.87 + 0.15 * rnd(i + 7)),
      );
    else line(out, 'metal', frame, [u, 0.18], [u, eave - 0.12], 0.062, 0.105, steel);
  }
}

function towerWall(out, f, w, eave, detail, roofGable) {
  const heights = [
      [0.35, 2.28],
      [3.14, 5.05],
      [5.96, 7.72],
    ],
    sidePosts = [0.055, w / 3, (2 * w) / 3, w - 0.055];
  const openings = heights.flatMap(([lo, hi]) =>
    [0.172, 0.5, 0.829].map((s) => rect(w * s - w * 0.128, w * s + w * 0.128, lo, hi)),
  );
  const outline = roofGable
    ? [
        [0, -0.08],
        [w, -0.08],
        [w, eave],
        [w / 2, eave + 1.49],
        [0, eave],
      ]
    : rect(0, w, -0.08, eave);
  plane(out, 'plaster', f, outline, detail >= 2 ? openings : [], white);
  if (!detail) {
    for (const opening of openings)
      quad4(out, 'wood', ...opening.map((p) => at(f, p, 0.016)), darkWood);
    for (const x of sidePosts)
      line(out, 'stone', f, [x, 0.05], [x, eave - 0.02], 0.02, 0.069, white);
    for (const y of [2.56, 5.38, eave - 0.22])
      line(out, 'stone', f, [0, y], [w, y], 0.023, 0.14, cream);
    return;
  }
  for (const [i, [lo, hi]] of heights.entries())
    for (const [j, section] of [0.172, 0.5, 0.829].entries()) {
      const x = w * section,
        s = w * 0.126;
      shutter(
        out,
        f,
        x,
        lo,
        hi,
        s * 2,
        detail >= 2 ? -0.131 : 0.016,
        detail,
        (i + j) % 2 === 1 && detail >= 2,
      );
      box(out, 'stone', f, x - s - 0.075, x + s + 0.075, lo - 0.115, lo + 0.033, 0, 0.095, cream);
      if (detail >= 2)
        line(
          out,
          'wood',
          f,
          [x - s, lo + 0.09],
          [x + s, hi - 0.07],
          0.102,
          0.025,
          tint(cedar, 0.91),
        );
    }
  for (const x of sidePosts)
    box(out, 'plaster', f, x - 0.041, x + 0.041, 0.05, eave - 0.02, -0.02, 0.129, white);
  for (const y of [2.56, 5.38, eave - 0.22])
    box(out, 'stone', f, 0, w, y, y + 0.15, -0.01, 0.172, cream);
  if (roofGable && detail) {
    line(out, 'wood', f, [-0.06, eave + 0.03], [w / 2, eave + 1.53], 0.064, 0.135, cedar);
    line(out, 'wood', f, [w / 2, eave + 1.53], [w + 0.04, eave + 0.03], 0.068, 0.134, cedar);
    const cy = eave + 0.55,
      r = 0.19;
    const aperture = Array.from({ length: 12 }, (_, i) => [
      w / 2 + r * Math.cos((i * Math.PI) / 6),
      cy + r * Math.sin((i * Math.PI) / 6),
    ]);
    plane(out, 'wood', f, aperture, [], dark, 0.022);
  }
}

function roof(out, parts, eave, central, detail) {
  const [a, b, c, d] = parts;
  const roofPoint = (p, y) => P(p[0], y, p[1]);
  const far = [d, c];
  const lift = central ? 1.72 : 0.73;
  const extension = (a, b, f) => a.map((x, i) => x + (x - b[i]) * f);
  const ext = (a, b, k) => extension(a, b, k);
  const e = ext(a, d, 0.054),
    f = ext(b, c, 0.055),
    g = ext(c, b, 0.065),
    h = ext(d, a, 0.064);
  const ridge = central
    ? [blend(e, f, 0.5), blend(h, g, 0.5)]
    : [blend(e, h, 0.48), blend(f, g, 0.48)];
  const caps = central
    ? [
        [e, ridge[0], ridge[1], h],
        [ridge[0], f, g, ridge[1]],
      ]
    : [
        [e, f, ridge[1], ridge[0]],
        [ridge[0], ridge[1], g, h],
      ];
  for (const [i, p] of caps.entries()) {
    const level = (p) => (ridge.includes(p) ? eave + lift : eave);
    const material = tint(clay, 0.87 + 0.18 * i);
    up(
      out,
      'roof',
      p.map((p) => roofPoint(p, level(p))),
      material,
    );
    up(
      out,
      'wood',
      p.map((p) => roofPoint(p, level(p) - 0.061)),
      tint(cedar, 0.72),
      true,
    );
    if (detail >= 2) {
      const start = central ? (i === 0 ? [e, h] : [f, g]) : i === 0 ? [e, f] : [h, g];
      const end = ridge;
      const len = Math.ceil(span(...start) * 2.75);
      for (let j = 0; j < len; j++) {
        const x = (j + 0.16) / len,
          y = (j + 0.38) / len;
        const p = [blend(...start, x), blend(...start, y), blend(...end, y), blend(...end, x)];
        up(
          out,
          'roof',
          p.map((q, k) => roofPoint(q, (k < 2 ? eave : eave + lift) + 0.011)),
          tint(clay, 0.77 + 0.21 * rnd(j + 3)),
        );
      }
    }
  }
  for (const [a, b] of [[e, f], far]) {
    const f0 = face(a, b),
      w = span(a, b);
    box(out, 'wood', f0, 0, w, eave - 0.085, eave + 0.012, -0.05, 0.075, tint(cedar, 0.8));
  }
}

function stair(out, frame, width, detail) {
  const center = width / 2,
    landing = 2.91,
    run = Math.min(4.74, width * 0.376),
    low = 0.085;
  const levels = [4, 7, 13, 15][detail];
  const portal = Array.from({ length: 9 }, (_, i) => {
    const a = (Math.PI * i) / 8;
    return [center + 0.51 * Math.cos(a), 0.97 + 0.45 * Math.sin(a)];
  });
  const doorway = [[center - 0.51, 0.03], [center + 0.51, 0.03], ...portal];
  const body = [
    [center - run - 0.8, -0.04],
    [center + run + 0.8, -0.04],
    [center + run + 0.75, 0.29],
    [center + 0.72, landing - 0.07],
    [center - 0.72, landing - 0.07],
    [center - run - 0.75, 0.29],
  ];
  plane(out, 'plaster', frame, body, [doorway], white, 2.16);
  plane(out, 'wood', frame, doorway, [], dark, 1.87);
  if (detail)
    for (const [a, b] of pairs(doorway))
      line(out, 'brick', frame, a, b, 2.177, 0.103, tint(brick, 0.86));
  for (const sign of [-1, 1]) {
    const start = center + sign * (run + 0.77),
      end = center + sign * 0.69;
    for (let i = 0; i < levels; i++) {
      const a = mix(start, end, i / levels),
        b = mix(start, end, (i + 1) / levels),
        y = mix(low, landing, (i + 1) / levels);
      box(
        out,
        'stone',
        frame,
        Math.min(a, b),
        Math.max(a, b),
        low - 0.13,
        y,
        0.51,
        2.13,
        tint(cream, 0.87 + 0.13 * rnd(i + 7)),
      );
    }
    for (const d of detail ? [0.52, 2.19] : [2.19]) {
      line(out, 'wood', frame, [start, low + 0.85], [end, landing + 0.85], d, 0.087, oak);
      line(
        out,
        'wood',
        frame,
        [start, low + 0.14],
        [end, landing + 0.14],
        d,
        0.063,
        tint(oak, 0.95),
      );
      const panels = detail >= 2 ? 8 : detail ? 5 : 3;
      for (let i = 0; i < panels; i++) {
        const a = mix(start, end, i / panels),
          b = mix(start, end, (i + 1) / panels);
        const y = mix(low, landing, i / panels),
          h = mix(low, landing, (i + 1) / panels);
        line(out, 'wood', frame, [a, y + 0.14], [a, y + 0.85], d + 0.002, 0.066, oak);
        if (detail) {
          line(out, 'wood', frame, [a, y + 0.16], [b, h + 0.8], d + 0.008, 0.064, oak);
          line(out, 'wood', frame, [a, y + 0.81], [b, h + 0.14], d + 0.014, 0.064, tint(oak, 0.91));
        }
      }
    }
  }
  box(
    out,
    'stone',
    frame,
    center - 0.73,
    center + 0.73,
    landing - 0.15,
    landing + 0.015,
    0.43,
    2.17,
    cream,
  );
  line(
    out,
    'wood',
    frame,
    [center - 0.73, landing + 0.82],
    [center + 0.73, landing + 0.82],
    2.213,
    0.092,
    oak,
  );
  if (detail)
    box(
      out,
      'wood',
      frame,
      center - 0.56,
      center + 0.56,
      landing,
      5.39,
      -0.082,
      0.088,
      tint(dark, 0.85),
    );
}

function build(out, detail) {
  const outer = footprintUV;
  const sections = [
    [3, 4, 1, 2],
    [5, 6, 11, 0],
    [7, 8, 9, 10],
  ].map((p) => p.map((i) => outer[i]));
  for (const [i, r] of sections.entries()) {
    const central = i === 1,
      eave = central ? 8.04 : 5.91;
    for (const [j, [a, b]] of pairs(r).entries()) {
      const f = face(a, b),
        w = span(a, b);
      box(
        out,
        'footing',
        f,
        0,
        w,
        -0.59,
        0.29,
        0,
        0.054,
        tint(earth, 0.83 + 0.14 * rnd(j + i + 3)),
      );
      if (central) towerWall(out, f, w, eave, j === 0 ? detail : detail >= 2 ? 1 : 0, j % 2 === 0);
      else if (j === 0 || j === 2)
        wingWall(out, f, w, eave, Math.round(w / 2.53), j === 0 ? detail : Math.min(detail, 1));
      else plane(out, 'wood', f, rect(0, w, 0.29, eave), [], tint(darkWood, 0.84), 0.012);
    }
    roof(out, r, eave, central, detail);
    if (!central) stair(out, face(r[0], r[1]), span(r[0], r[1]), detail);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
