import {
  abox,
  facade,
  fbox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  curtains: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  dressings: { slot: 'trim', graph: 'stone_limestone', roughness: 0.97 },
  steps: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  recesses: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.99 },
};
const [ash, sand, iron, lichen, dressed, shadow] = [
  '96978e',
  'aaa393',
  '727367',
  '81836a',
  'b4b6aa',
  '57584c',
].map(rgb);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const coords = (p, y) => [p[0], y, p[1]];
const { outline, entrance, terrain } = site;
const crest = [
  2.65, 3.85, 3.35, 5.75, 7.15, 5.22, 4.96, 4.67, 5.3, 4.42, 5.7, 5.34, 3.46, 5.1, 3.78,
];
const width = [
  1.16, 1.27, 1.17, 1.35, 1.53, 1.6, 1.33, 1.46, 1.17, 1.15, 1.22, 1.26, 1.1, 1.24, 1.29,
];
const grade = ([x, z]) => {
  const { origin, size, resolution, values } = terrain;
  const a = ((x - origin[0]) / size) * (resolution - 1),
    b = ((z - origin[1]) / size) * (resolution - 1);
  const i = Math.floor(a),
    j = Math.floor(b);
  return lerp(
    lerp(values[i + j * resolution], values[i + 1 + j * resolution], a - i),
    lerp(values[i + (j + 1) * resolution], values[i + 1 + (j + 1) * resolution], a - i),
    b - j,
  );
};
const signs = (ring) =>
  Math.sign(
    ring.reduce((value, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return value + p[0] * q[1] - p[1] * q[0];
    }, 0),
  );
const sign = signs(outline);
function edge(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { len, outward: [(sign * (b[1] - a[1])) / len, (sign * (a[0] - b[0])) / len] };
}
const interior = outline.map((p, i) => {
  const prev = (i + outline.length - 1) % outline.length,
    next = (i + 1) % outline.length;
  const a = edge(outline[prev], p).outward,
    b = edge(p, outline[next]).outward;
  const parallel = Math.max(0.38, 1 + a[0] * b[0] + a[1] * b[1]);
  return p.map((v, j) => v - ((a[j] + b[j]) * width[i]) / parallel);
});
function face(out, slot, p, q, r, s, n, color) {
  const [a, b, c] = q.map((v, i) => v - p[i]),
    [x, y, z] = r.map((v, i) => v - p[i]);
  const facing = (b * z - c * y) * n[0] + (c * x - a * z) * n[1] + (a * y - b * x) * n[2];
  if (Math.abs(facing) < 1e-8) return;
  if (facing < 0) [q, s] = [s, q];
  tri(out, slot, p, q, r, color);
  tri(out, slot, p, r, s, color);
}
function masonryTint(seed, t, h) {
  const wave =
    0.5 +
    0.32 * Math.sin(seed * 1.88 + t * 4.4 + h * 0.87) +
    0.13 * Math.cos(seed * 0.27 + t * 5.3 - h * 0.55);
  const damp = 0.16 + 0.15 * Math.sin(seed * 0.78 + t * 1.29 + h * 0.75);
  return mix(
    mix(mix(ash, sand, wave * 0.82), iron, damp),
    lichen,
    0.15 + 0.12 * Math.cos(seed + 2 * t + h * 0.46),
  );
}
const gradeBase = outline.map((p) => grade(p) - 0.85);
const crown = outline.map((p, i) => grade(p) + crest[i]);
const entranceIndex = 6;
function curtain(out, level, i) {
  const j = (i + 1) % outline.length;
  const a = outline[i],
    b = outline[j],
    c = interior[i],
    d = interior[j];
  const { len, outward: n } = edge(a, b);
  const [nx, nz] = n;
  const forward = (u) => mix(a, b, u / len);
  const roughBehind = (u) => mix(c, d, u / len);
  const grade0 = (u) =>
    Math.min(lerp(gradeBase[i], gradeBase[j], u / len), grade(forward(u)) - 0.72);
  const bareTop = (u) => lerp(crown[i], crown[j], u / len);
  const top = (u) =>
    bareTop(u) + (level < 2 ? 0 : 0.17 * Math.sin(u * 1.33) * Math.sin((Math.PI * u) / len));
  const gateOffset =
    i === entranceIndex
      ? entrance.p.reduce((v, x, k) => v + ((x - a[k]) * (b[k] - a[k])) / len, 0)
      : null;
  const door =
    gateOffset === null
      ? []
      : [gateOffset - entrance.width * 0.5, gateOffset + entrance.width * 0.5];
  const behind = (u) => {
    if (door.length === 0) return roughBehind(u);
    // Shape both reveals to the inside flight, while returning to the original corner mitres.
    const slot = (value) => forward(value).map((v, j) => v + entrance.axisInside[j] * 1.22);
    if (u < door[0]) return mix(c, slot(door[0]), u / door[0]);
    if (u > door[1]) return mix(slot(door[1]), d, (u - door[1]) / (len - door[1]));
    return slot(u);
  };
  const grade1 = (u) => grade(behind(u)) - 0.34;
  const runs = [0, ...door, len];
  for (let k = 1; k < runs.length; k++) {
    const low = runs[k - 1],
      high = runs[k];
    const bays = Math.ceil((high - low) / [6, 3.7, 1.45, 0.95][level]);
    const tiers = Math.max(
      1,
      Math.ceil(
        (top((low + high) * 0.5) - grade0((low + high) * 0.5)) / [9.8, 4.0, 1.62, 0.93][level],
      ),
    );
    const isDoor = door.length > 0 && k === 2;
    for (let s = 1; s <= bays; s++) {
      const u = lerp(low, high, (s - 1) / bays),
        v = lerp(low, high, s / bays);
      const f = forward(u),
        g = forward(v),
        h = behind(v),
        p = behind(u);
      const Fu = top(u),
        Fv = top(v);
      const a0 = isDoor ? entrance.clearHeight : grade0(u),
        b0 = isDoor ? entrance.clearHeight : grade0(v);
      const a1 = isDoor ? entrance.clearHeight : grade1(u),
        b1 = isDoor ? entrance.clearHeight : grade1(v);
      for (let n = 1; n <= tiers; n++) {
        const t = (n - 1) / tiers,
          e = n / tiers,
          color = masonryTint(
            i,
            (u + v) * 0.5,
            lerp((a0 + b0) * 0.5, (Fu + Fv) * 0.5, (t + e) * 0.5),
          );
        face(
          out,
          'curtains',
          coords(f, lerp(a0, Fu, t)),
          coords(g, lerp(b0, Fv, t)),
          coords(g, lerp(b0, Fv, e)),
          coords(f, lerp(a0, Fu, e)),
          [nx, 0, nz],
          color,
        );
        face(
          out,
          'curtains',
          coords(p, lerp(a1, Fu, t)),
          coords(h, lerp(b1, Fv, t)),
          coords(h, lerp(b1, Fv, e)),
          coords(p, lerp(a1, Fu, e)),
          [-nx, 0, -nz],
          mix(color, iron, 0.12),
        );
        if (level >= 2 && s % 2 === 0 && n < tiers && !isDoor) {
          const begin = lerp(u, v, 0.08 + 0.1 * Math.sin(i + n)),
            end = lerp(u, v, 0.89);
          const bottom = lerp(a0, Fu, t) + 0.1;
          const top = lerp(a0, Fu, e) - 0.07;
          if (top > bottom + 0.12) {
            const frame = facade(
              forward(begin),
              sign < 0 ? [b[0] - a[0], b[1] - a[1]] : [a[0] - b[0], a[1] - b[1]],
            );
            const length = end - begin;
            fbox(
              out,
              'curtains',
              sign < 0 ? frame : facade(forward(end), frame.along),
              0,
              length,
              bottom,
              top,
              0.009,
              0.047,
              mix(color, dressed, 0.075 + 0.11 * Math.sin(n * 4.7 + s)),
              { bottom: false },
            );
          }
        }
      }
      face(
        out,
        'dressings',
        coords(f, Fu),
        coords(g, Fv),
        coords(h, Fv),
        coords(p, Fu),
        [0, 1, 0],
        masonryTint(i, u, Fu),
      );
      if (isDoor)
        face(
          out,
          'recesses',
          coords(f, entrance.clearHeight),
          coords(g, entrance.clearHeight),
          coords(h, entrance.clearHeight),
          coords(p, entrance.clearHeight),
          [0, -1, 0],
          shadow,
        );
    }
  }
  for (const u of door) {
    const outside = forward(u),
      inside = behind(u);
    const d = u === door[0] ? 1 : -1;
    face(
      out,
      'dressings',
      coords(outside, grade0(u)),
      coords(inside, grade1(u)),
      coords(inside, entrance.clearHeight),
      coords(outside, entrance.clearHeight),
      [(b[0] - a[0]) * d, 0, (b[1] - a[1]) * d],
      dressed,
    );
  }
  if ([0, 1, 5, 7, 8, 9, 11, 12, 13, 14].includes(i) || len < 3.5) return;
  const finials = Math.floor(len / (level === 0 ? 5.2 : 3.65));
  for (let k = 0; k < finials; k++) {
    // Several former parapet uprights survive as low irregular blocks.
    if ((i + k * 3) % 5 === 1) continue;
    const u = ((k + 0.45) * len) / finials;
    const g = forward(u),
      h = behind(u);
    const mid = mix(g, h, 0.27),
      along = [-nz, nx],
      F = facade(mid, along);
    const y = top(u);
    const s = 0.43 + 0.28 * Math.sin(i * 0.7 + 2.43 * k),
      w = 0.65 + 0.24 * Math.cos(i + 0.74 * k);
    fbox(out, 'dressings', F, -w * 0.5, w * 0.5, y - 0.13, y + s, -0.4, 0.4, masonryTint(i, u, y));
  }
}

function rebuildGate(out, level) {
  const p = entrance.p,
    F = facade(p, [-1, 0.0525]);
  const h = entrance.clearHeight,
    gap = entrance.width * 0.5;
  const trim = (a, b, y, Y, d0, d1, col = dressed) =>
    fbox(out, 'dressings', F, a, b, y, Y, d0, d1, col);
  const seat = 0.052;
  for (const side of [-1, 1]) {
    const x = side * gap,
      z = x + side * 0.32;
    const a = Math.min(x, z),
      b = Math.max(x, z);
    trim(a, b, -0.04, h, -0.05, 0.16);
    if (level >= 2) {
      trim(a - 0.04, b + 0.04, -0.02, 0.11, -0.036, 0.19);
      trim(a - 0.02, b + 0.02, h - 0.14, h, -0.047, 0.182);
    }
  }
  trim(-gap - 0.325, gap + 0.325, h, h + 0.34, -0.05, 0.221);
  trim(-0.95, 0.95, h + 0.34, h + 1.0, -0.04, 0.15, mix(dressed, ash, 0.25));
  trim(-1.015, 1.015, h + 0.91, h + 1.045, -0.04, 0.245);
  const arc = level === 0 ? 5 : level === 1 ? 8 : 12;
  for (let k = 0; k < arc; k++) {
    const a = (Math.PI * k) / arc,
      b = (Math.PI * (k + 1)) / arc;
    const project = (phi, dist, depth) =>
      F.P(Math.cos(phi) * dist, h + 1.04 + Math.sin(phi) * 0.67, depth);
    face(
      out,
      'dressings',
      project(a, 1.04, 0.16),
      project(b, 1.04, 0.16),
      project(b, 1.12, 0.27),
      project(a, 1.12, 0.27),
      [0, 1, -1],
      dressed,
    );
    tri(
      out,
      'recesses',
      F.P(0, h + 1.045, 0.07),
      project(a, 1.04, 0.15),
      project(b, 1.04, 0.15),
      mix(ash, shadow, 0.35),
    );
  }
  if (level >= 2) {
    const panel = [
      [-0.72, 0.53],
      [-0.56, 0.69],
      [-0.29, 0.69],
      [-0.14, 0.81],
      [0.31, 0.82],
      [0.5, 0.71],
      [0.67, 0.69],
      [0.69, 0.55],
      [0.55, 0.5],
      [0.43, 0.54],
      [0.26, 0.41],
      [0.04, 0.43],
      [-0.17, 0.42],
      [-0.27, 0.52],
      [-0.57, 0.44],
    ];
    for (let n = 1; n < panel.length - 1; n++) {
      const q = (i) => F.P(panel[i][0], h + panel[i][1], 0.174);
      tri(out, 'dressings', q(0), q(n + 1), q(n), mix(dressed, ash, 0.52));
    }
  }
  const count = 10,
    length = 5.9,
    rise = 1.55;
  const pathX = (z) => p[0] + 0.119 * z;
  for (let i = 0; i < count; i++) {
    const a = (i * length) / count,
      b = ((i + 1) * length) / count,
      y = ((i + 1) * rise) / count;
    const z0 = p[1] + seat + a,
      z1 = p[1] + seat + b;
    abox(
      out,
      'steps',
      [pathX(a) - 0.8, Math.min(grade([pathX(a), z0]), y - 0.22) - 0.1, z0],
      [pathX(b) + 0.8, y, z1],
      masonryTint(2, i, y),
      { bottom: false },
    );
  }
  const z0 = p[1] + seat + length,
    z1 = z0 + 2.25;
  const x = pathX(length) + 0.35;
  abox(
    out,
    'steps',
    [x - 1.2, grade([x, z0]) - 0.3, z0],
    [x + 1.1, rise, z1],
    mix(dressed, ash, 0.38),
    { bottom: false },
  );
}

function standingRoom(out, level) {
  // These wall lines sit within the separate mapped enclosure. The courtyard and view remain open.
  const blocks = [
    [-0.7, 17.0, 7.8, 1.05, 4.75],
    [-0.7, 23.8, 7.8, 1.05, 4.2],
    [-0.7, 18.0, 1.04, 5.8, 3.65],
    [6.05, 18.0, 1.05, 5.8, 4.1],
    [1.0, 6.1, 6.4, 1.02, 2.85],
    [7.0, -1.8, 1.05, 7.9, 3.05],
    [-7.0, -20.1, 6.9, 0.9, 3.4],
    [-0.3, -20.3, 0.95, 6.1, 3.1],
  ];
  for (const [i, [x, z, w, d, h]] of blocks.entries()) {
    const lows = [grade([x, z]), grade([x + w, z]), grade([x + w, z + d]), grade([x, z + d])];
    const lower = Math.min(...lows) - 0.75,
      crown = Math.max(...lows) + h;
    const runs = Math.ceil(w / [4.8, 3, 1.1, 0.76][level]);
    for (let k = 1; k <= runs; k++) {
      const a = x + (w * (k - 1)) / runs,
        b = x + (w * k) / runs;
      const notch = (i * 3 + k) % 7 === 2 ? 0.29 : 0;
      abox(
        out,
        'curtains',
        [a, lower, z],
        [b, crown - notch, z + d],
        masonryTint(i, k, crown - notch),
        { bottom: false },
      );
    }
  }
  if (level < 2) return;
  for (const [x, z, w, d, h] of [
    [-6.4, 15.1, 1.8, 1.3, 1.55],
    [3.7, 27.3, 2.45, 1.32, 1.35],
    [0.1, -8.2, 2.3, 0.7, 0.73],
    [-0.8, 29.95, 3.1, 1.1, 0.55],
  ]) {
    const g = grade([x, z]);
    abox(out, 'steps', [x, g - 0.53, z], [x + w, g + h, z + d], mix(ash, lichen, 0.43), {
      bottom: false,
    });
  }
}

function courtApproach(out, level) {
  const approach = [
    [-13.14, -21.43],
    [-12.24, -17.85],
    [-10.5, -14.0],
    [-7.5, -9.2],
    [-5.1, -6.08],
  ];
  for (let i = 1; i < approach.length; i++) {
    const a = approach[i - 1],
      b = approach[i],
      { len, outward } = edge(a, b);
    const bands = level < 2 ? 2 : Math.ceil(len / 0.57);
    const A = grade(a),
      B = grade(b);
    for (let j = 1; j <= bands; j++) {
      const start = (j - 1) / bands,
        end = j / bands;
      const f = mix(a, b, start),
        g = mix(a, b, end);
      const p = (point, t, side) =>
        coords(
          point.map((v, k) => v + outward[k] * side),
          lerp(A, B, t) + 0.074,
        );
      face(
        out,
        'steps',
        p(f, start, -0.63),
        p(g, end, -0.63),
        p(g, end, 0.63),
        p(f, start, 0.63),
        [0, 1, 0],
        mix(ash, dressed, 0.16 + 0.08 * Math.sin(i * 2.72 + j * 1.41)),
      );
    }
  }
}

function build(out, level) {
  for (let i = 0; i < outline.length; i++) curtain(out, level, i);
  rebuildGate(out, level);
  standingRoom(out, level);
  courtApproach(out, level);
}
export const buildSkyline = outwardFaces((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outwardFaces((out) => build(out, 1), { grade: -2 });
export const buildStreet = outwardFaces((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outwardFaces((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
