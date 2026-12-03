import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  sand: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  patina: { slot: 'trim', localRef: 'palette:#ffffff', name: 'lichen-and-moss', roughness: 0.99 },
};
const { east, south } = site.axes;
const brown = rgb('81715d'),
  gray = rgb('676359'),
  pale = rgb('9a8f77');
const rust = rgb('86624c'),
  wet = rgb('56584c'),
  green = rgb('78815e'),
  soil = rgb('726554');
const rnd = (i, j) =>
  (((Math.imul(i + 83, 1597334677) ^ Math.imul(j + 5, 3812015801)) >>> 0) % 8179) / 8178;
const tint = (c, t) => c.map((v) => Math.min(0.99, v * t));
const mix = (a, b, t) => a + (b - a) * t;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const P = (x, y, z) => {
  const q = xz(x, z);
  return [q[0], y, q[1]];
};
const F = (x, z, a, b) => wallFace(xz(x, z), xz(a, b));
const ring = (x, z, a, b) =>
  [
    [x - a, z - b],
    [x - a, z + b],
    [x + a, z + b],
    [x + a, z - b],
  ].map((p) => xz(...p));
const edge = (p, j) => wallFace(p[j], p[(j + 1) % p.length]);
const band = (o, slot, f, a, b, y, h, d, c) => fbox(o, slot, f, a, b, y, y + h, -0.06, d, c);
const ground = (x, z) => 0.18 - 0.035 * Math.abs(x + 1) - 0.046 * Math.abs(z + 0.9) + 0.018 * z;

function slab(o, x, z, lo, hi, w, l, color) {
  extrude(withFootprintCaps(o), 'plinth', ring(x, z, w, l), lo, hi, color);
}
function stoneRun(o, f, a, b, y, top, depth, level, salt, slot = 'laterite') {
  const palette = slot === 'brick' ? [rust, brown, rust] : [brown, gray, wet];
  const c = tint(palette[salt % 3], 0.86 + rnd(salt, 19) * 0.18);
  fbox(o, slot, f, a, b, y, top, -depth, 0, c);
  if (level < 2) return;
  const N = Math.max(1, Math.round((b - a) / (level === 3 ? 0.91 : 1.42)));
  const M = Math.max(1, Math.round((top - y) / (level === 3 ? 0.5 : 0.89)));
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const x = mix(a, b, i / N) + 0.018,
        u = mix(a, b, (i + 1) / N) - 0.019;
      const h = mix(y, top, j / M) + 0.014,
        v = mix(y, top, (j + 1) / M) - 0.014;
      const random = rnd(i + j * 22, salt),
        d = 0.021 + random * 0.053;
      const color = tint(palette[(salt + i + j) % 3], 0.86 + rnd(i + 6 * j, salt + 21) * 0.24);
      const s = (U, V, D) => f.P(U, V, D);
      if (level === 2) quad4(o, slot, s(x, h, d), s(u, h, d), s(u, v, d), s(x, v, d), color);
      else {
        const e = Math.min(0.034, (u - x) * 0.12, (v - h) * 0.13);
        const inside = [
          s(x + e, h + e, d),
          s(u - e, h + e, d),
          s(u - e, v - e, d),
          s(x + e, v - e, d),
        ];
        const outside = [s(x, h, 0), s(u, h, 0), s(u, v, 0), s(x, v, 0)];
        quad4(o, slot, ...inside, color);
        for (let k = 0; k < 4; k++)
          quad4(
            o,
            slot,
            outside[k],
            outside[(k + 1) % 4],
            inside[(k + 1) % 4],
            inside[k],
            tint(color, 0.82),
          );
        if (random > 0.91) {
          const q = mix(x, u, 0.35 + rnd(i, j) * 0.27),
            w = Math.min(0.14, (u - x) * 0.22);
          const g = mix(h, v, 0.3 + rnd(i, j + 3) * 0.31);
          quad4(
            o,
            'patina',
            s(q - w, g - 0.039, d + 0.002),
            s(q + w, g - 0.032, d + 0.002),
            s(q + w * 0.74, g + 0.082, d + 0.002),
            s(q - w * 0.65, g + 0.042, d + 0.002),
            tint(green, 0.86 + rnd(i, salt) * 0.14),
          );
        }
      }
    }
}

function steps(o, f, u, height, base, w, reach, level) {
  const n = [2, 3, 4, 5][level];
  for (let j = 0; j < n; j++) {
    const y = mix(height, base + 0.06, j / n);
    fbox(
      o,
      'plinth',
      f,
      u - w * 0.5,
      u + w * 0.5,
      base - 0.23,
      y,
      (j * reach) / n,
      ((j + 1) * reach) / n + 0.018,
      tint(pale, 0.79 + rnd(j, 71) * 0.18),
    );
  }
}
function carvedFrame(o, f, u, base, top, level, solid) {
  const half = solid ? 0.69 : 0.63;
  if (solid)
    fbox(o, 'laterite', f, u - half, u + half, base + 0.16, top - 0.028, -0.031, 0.064, wet);
  for (const k of [-1, 1]) {
    const pos = u + k * (half + 0.113);
    fbox(o, 'sand', f, pos - 0.12, pos + 0.12, base, top + 0.06, -0.031, 0.178, tint(pale, 0.86));
    if (level >= 1) {
      band(o, 'sand', f, pos - 0.17, pos + 0.17, base + 0.08, 0.117, 0.224, tint(pale, 0.75));
      band(o, 'sand', f, pos - 0.178, pos + 0.178, top - 0.164, 0.116, 0.224, tint(pale, 0.76));
    }
  }
  fbox(
    o,
    'sand',
    f,
    u - half - 0.31,
    u + half + 0.31,
    top - 0.09,
    top + 0.38,
    -0.06,
    0.266,
    tint(pale, 0.92),
  );
  if (level >= 1) {
    band(
      o,
      'sand',
      f,
      u - half - 0.36,
      u + half + 0.36,
      top + 0.34,
      0.141,
      0.308,
      tint(pale, 0.88),
    );
    band(
      o,
      'laterite',
      f,
      u - half - 0.43,
      u + half + 0.43,
      top + 0.475,
      0.187,
      0.246,
      tint(brown, 0.88),
    );
  }
  if (level < 2) return;
  if (solid)
    for (const k of [-1, 1]) {
      const x = u + k * 0.12;
      fbox(
        o,
        'sand',
        f,
        x - 0.071,
        x + 0.071,
        base + 0.29,
        top - 0.15,
        0.031,
        0.109,
        tint(pale, 0.75),
      );
    }
  for (let i = 0; i < (level === 3 ? 9 : 5); i++) {
    const n = level === 3 ? 9 : 5,
      x = u - half + (2 * half * (i + 0.5)) / n,
      y = top + 0.159;
    tri(
      o,
      'sand',
      f.P(x - 0.052, y, 0.282),
      f.P(x + 0.042, y - 0.075, 0.284),
      f.P(x + 0.068, y + 0.072, 0.286),
      tint(gray, 0.89 + rnd(i, 17) * 0.19),
    );
  }
}

function terrace(o, level) {
  const { towers } = site;
  const left = Math.min(...towers.map((m) => m.z - m.halfZ)) - 1.35,
    right = Math.max(...towers.map((m) => m.z + m.halfZ)) + 1.25;
  const z = (left + right) * 0.5,
    m = towers[1],
    x = m.x - 0.19,
    w = 4.64;
  slab(o, x, z, -1.13, -0.01, w + 0.18, (right - left) / 2 + 0.22, tint(wet, 0.83));
  slab(o, x, z, -0.01, 0.24, w, (right - left) / 2, soil);
  if (level >= 1) slab(o, x, z, 0.24, 0.41, w - 0.16, (right - left) / 2 - 0.21, tint(pale, 0.81));
  for (let j = 0; j < towers.length; j++) {
    const v = towers[j],
      f = F(x - w, v.z - 1.85, x - w, v.z + 1.85);
    steps(o, f, 1.85, level === 0 ? 0.24 : 0.41, ground(x - w, v.z), 2.49, 1.65, level);
    const y = v.floor;
    slab(o, v.x, v.z, 0.218, y - 0.151, v.halfX + 0.461, v.halfZ + 0.42, tint(wet, 0.89));
    slab(o, v.x, v.z, y - 0.151, y, v.halfX + 0.197, v.halfZ + 0.192, tint(pale, 0.85 + j * 0.025));
  }
}

function mainWalls(o, m, level) {
  const p = ring(m.x, m.z, m.halfX, m.halfZ);
  const y = m.floor,
    wallTop = m.shoulder;
  for (let j = 0; j < 4; j++) {
    const f = edge(p, j),
      u = f.length * 0.5;
    if (j === 0) {
      // Retain the ruined western entrance and the detached piers without filling its cavity.
      const leftTop = m.westDamage[0],
        rightTop = m.westDamage[1];
      stoneRun(o, f, 0.012, u - 0.81, y, leftTop, 1.08, level, m.seed + 2);
      stoneRun(o, f, u + 0.85, f.length - 0.012, y, rightTop, 1.11, level, m.seed + 13);
      if (level > 0) {
        const a = u - 0.87,
          b = u + 0.9;
        fbox(o, 'sand', f, a - 0.153, a + 0.145, y, leftTop - 0.23, -0.06, 0.143, tint(pale, 0.87));
        fbox(
          o,
          'sand',
          f,
          b - 0.133,
          b + 0.123,
          y,
          rightTop - 0.21,
          -0.065,
          0.136,
          tint(pale, 0.76),
        );
        for (const [k, target] of [
          [-1, leftTop],
          [1, rightTop],
        ]) {
          const low = target - 0.052;
          const z = m.z + k * (m.halfZ * 0.67);
          const a = m.x - m.halfX + 0.28;
          for (let i = 0; i < (level === 3 ? 4 : 2); i++) {
            block(
              o,
              m.seed + i + k,
              a + 0.27 * i,
              low + 0.029 * i,
              z + k * 0.09 * i,
              0.24,
              0.28,
              0.19 + rnd(i, m.seed + 13) * 0.22,
              k * 0.13,
            );
          }
        }
      }
      continue;
    }
    const outer = j === 2 ? wallTop : m.wallReturn;
    const a = j === 1 ? m.sideErosion : 0,
      b = j === 3 ? f.length - m.sideErosion : f.length;
    stoneRun(o, f, a, b, y, outer, 1.19, level, m.seed + j * 12);
    if (level >= 2) chamberBlocks(o, f, a, b, y, outer, level, m.seed + j * 31);
    if (j !== 2) {
      const lo = j === 1 ? f.length * 0.51 : 0.035,
        hi = j === 1 ? f.length - 0.016 : f.length * 0.49;
      stoneRun(o, f, lo, hi, outer, m.shoulder, 1.01, level, m.seed + j * 9 + 31);
    }
    const c = j === 2 ? u : u + (j === 1 ? 0.33 : -0.29);
    if (level > 0 || j === 2)
      carvedFrame(o, f, c, y + 0.05, Math.min(y + 2.62, outer - 0.81), level, true);
    if (level === 0) continue;
    const starts =
      level >= 2
        ? [
            [0.23, 0.104, 0.14],
            [0.34, 0.121, 0.228],
            [0.475, 0.094, 0.162],
          ]
        : [[0.32, 0.191, 0.21]];
    for (const [h, d, w] of starts)
      band(o, 'sand', f, a + 0.034, b - 0.035, outer - h, d, w, tint(pale, 0.82));
  }
}
function chamberBlocks(o, f, a, b, y, top, level, seed) {
  const columns = level === 3 ? 7 : 4,
    courses = level === 3 ? 9 : 5;
  for (let i = 0; i < courses; i++)
    for (let j = 0; j < columns; j++) {
      const shift = (i % 2) * 0.26;
      const c = Math.max(a + 0.025, mix(a, b, (j - shift) / columns) + 0.029);
      const d = Math.min(b - 0.025, mix(a, b, (j + 1 - shift) / columns) - 0.025);
      const base = mix(y, top, i / courses) + 0.016,
        hi = mix(y, top, (i + 1) / courses) - 0.019;
      if (d - c < 0.07) continue;
      const depth = -1.21 - rnd(seed + i, j) * 0.028;
      const color = tint(j % 3 === 1 ? wet : gray, 0.84 + rnd(i + j * 7, seed) * 0.22);
      quad4(
        o,
        'laterite',
        f.P(d, base, depth),
        f.P(c, base, depth),
        f.P(c, hi, depth),
        f.P(d, hi, depth),
        color,
      );
    }
}

const upper = [0, 0.15, 0.28, 0.31, 0.47, 0.51, 0.65, 0.71, 0.83, 0.91, 1];
function brokenCrown(o, m, level) {
  const steps =
    level === 0 ? [0, 3, 6, 10] : level === 1 ? [0, 2, 3, 5, 6, 8, 10] : upper.map((_, i) => i);
  const subdivisions = [2, 3, 5, 7][level];
  const spans = [1, 0.95, 0.9, 0.91, 0.78, 0.8, 0.65, 0.68, 0.48, 0.43, 0.33];
  const polygon = (i, j, t, inner = false) => {
    const h = upper[i],
      r = spans[i];
    const scale = inner ? r * 0.63 : r;
    const coords = [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ];
    const from = coords[j],
      to = coords[(j + 1) % 4];
    const faceIndex = t === 1 ? (j + 1) % 4 : j;
    const q = t === 1 ? 0 : Math.round(t * subdivisions);
    const chip = i === 0 ? 0 : (rnd(faceIndex * 31 + q, m.seed + i) - 0.5) * 0.07;
    const k = i === 10 ? (rnd(faceIndex * 23 + q, m.seed) - 0.5) * 0.17 : 0;
    return P(
      m.x + m.halfX * mix(from[0], to[0], t) * (scale + chip) + 0.3 * h,
      mix(m.shoulder, m.top, h) + k,
      m.z + m.halfZ * mix(from[1], to[1], t) * (scale + chip),
    );
  };
  for (let i = 1; i < steps.length; i++) {
    const lo = steps[i - 1],
      hi = steps[i];
    for (const j of [1, 2, 3])
      for (let k = 0; k < subdivisions; k++) {
        const damage = Math.max(1, Math.floor(subdivisions * (0.31 + (i % 3) * 0.07)));
        const remains = j === 2 || (j === 1 ? k >= damage : k < subdivisions - damage);
        if (!remains) continue;
        const A = k / subdivisions,
          B = (k + 1) / subdivisions;
        const a = polygon(lo, j, A),
          b = polygon(lo, j, B),
          c = polygon(hi, j, B),
          d = polygon(hi, j, A);
        const aa = polygon(lo, j, A, true),
          bb = polygon(lo, j, B, true),
          cc = polygon(hi, j, B, true),
          dd = polygon(hi, j, A, true);
        const c1 = tint(
          (i + j + k) % 3 === 0 ? brown : gray,
          0.84 + rnd(i + 33 * k, m.seed + j) * 0.22,
        );
        tri(o, 'laterite', a, b, c, c1);
        tri(o, 'laterite', a, c, d, c1);
        tri(o, 'laterite', bb, aa, dd, tint(c1, 0.76));
        tri(o, 'laterite', bb, dd, cc, tint(c1, 0.74));
        if (hi === 10 || level >= 2) {
          tri(o, 'laterite', d, c, cc, tint(brown, 0.91));
          tri(o, 'laterite', d, cc, dd, tint(gray, 0.89));
        }
        if (j !== 2 && level > 0) {
          tri(o, 'laterite', a, d, dd, tint(wet, 0.82));
          tri(o, 'laterite', a, dd, aa, tint(wet, 0.86));
          tri(o, 'laterite', bb, cc, c, tint(wet, 0.86));
          tri(o, 'laterite', bb, c, b, tint(wet, 0.83));
        }
      }
  }
  if (level < 2) return;
  // Stepped remnants of the miniature false towers on the sound east corners.
  for (const [i, j] of [
    [3, -1],
    [5, 1],
    [7, -1],
    [8, 1],
  ]) {
    const s = spans[i],
      x = m.x + m.halfX * s * 0.86,
      z = m.z + j * m.halfZ * s * 0.86;
    const h = mix(m.shoulder, m.top, upper[i]),
      l = 0.29 + 0.1 * (1 - upper[i]);
    const f = F(x - l, z - l, x - l, z + l);
    for (let k = 0; k < 3; k++) {
      const e = k * 0.067;
      fbox(
        o,
        'laterite',
        f,
        e,
        f.length - e,
        h - 0.034 + k * 0.16,
        h + 0.146 + k * 0.16,
        -l * 1.67 + e,
        -e + 0.03,
        tint(k % 2 === 0 ? brown : gray, 0.88),
      );
    }
  }
}

function perimeter(o, outline, inner, level) {
  const r = outline;
  for (let j = 0; j < 4; j++) {
    const f = edge(r, j),
      count =
        level === 0
          ? 2
          : level === 1
            ? 9
            : Math.max(7, Math.round(f.length / (level === 3 ? 1.85 : 2.85)));
    for (let i = 0; i < count; i++) {
      let a = (f.length * i) / count + 0.043,
        b = (f.length * (i + 1)) / count - 0.045;
      const openingA = f.length * 0.5 - 1.79,
        openingB = f.length * 0.5 + 1.79;
      if (j === 0 && a < openingB && b > openingA) {
        if (a < openingA) b = openingA;
        else if (b > openingB) a = openingB;
        else continue;
      }
      if (!inner && level > 0 && (i + 3 * j) % 9 === 5) continue;
      const mid = (a + b) / 2;
      const [x, , z] = f.P(mid, 0),
        u = dot(east, [x, z]),
        v = dot(south, [x, z]);
      const y = ground(u, v) - 0.25,
        h = 0.61 + rnd(i, j + 34) * 0.5 + Number(inner) * 0.15;
      const c = i % 4 === 0 ? gray : brown;
      fbox(o, 'laterite', f, a, b, y, y + h, -0.74, 0.027, tint(c, 0.82 + rnd(i, j) * 0.24));
      if (level >= 2 && (i + j) % 5 !== 3) {
        fbox(
          o,
          'sand',
          f,
          a + 0.08,
          b - 0.08,
          y + h - 0.029,
          y + h + 0.141,
          -0.64,
          -0.053,
          tint(wet, 0.9 + rnd(i, j + 11) * 0.19),
        );
      }
    }
  }
}
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
function annex(o, level, [x, z], brick) {
  const h = ground(x, z),
    p = ring(x, z, 2.45, 2.07);
  slab(o, x, z, h - 0.29, h + 0.28, 2.67, 2.22, tint(wet, 0.83));
  if (level === 0) return;
  for (const j of [1, 2, 3]) {
    const f = edge(p, j);
    const y = h + 0.251;
    stoneRun(
      o,
      f,
      0.05,
      f.length - 0.043,
      y,
      y + (brick ? 0.16 : 0.65) + rnd(j, 23) * 0.42,
      0.46,
      level,
      832 + j,
      brick ? 'brick' : 'laterite',
    );
  }
}
function westRemains(o, level) {
  const f = F(site.outer[0] + 0.16, -3.1, site.outer[0] + 0.16, 3.11),
    m = f.length * 0.5;
  const inset = F(site.inner[0] + 0.15, -2.94, site.inner[0] + 0.15, 3.04);
  for (const [j, G] of [f, inset].entries()) {
    const y = ground(j === 0 ? site.outer[0] : site.inner[0], 0),
      c = m - 0.13;
    for (const k of [-1, 1]) {
      const u = c + k * 1.86;
      fbox(o, 'plinth', G, u - 0.39, u + 0.37, y - 0.27, y + 0.42, -1.01, 0.31, soil);
      fbox(
        o,
        'laterite',
        G,
        u - 0.31,
        u + 0.29,
        y + 0.36,
        y + (j === 0 ? 1.19 : 1.67),
        -0.41,
        0.05,
        tint(brown, 0.81),
      );
    }
    if (level >= 1) steps(o, G, m, 0.21, y - 0.044, 2.62, 1.08, level);
  }
}
function block(o, i, x, y, z, w, l, h, a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const pos = (u, v, q) => P(x + u * c - v * s, y + q, z + u * s + v * c);
  const loops = [
    [-w, -l],
    [-w, l],
    [w, l],
    [w, -l],
  ];
  const base = loops.map((p) => pos(...p, 0));
  const top = loops.map(([a, b], j) =>
    pos(
      a * (0.82 + rnd(i, j) * 0.17),
      b * (0.82 + rnd(j, i) * 0.17),
      h * (0.61 + rnd(i, 17 + j) * 0.39),
    ),
  );
  const color = tint(i % 5 === 0 ? wet : i % 3 === 1 ? gray : brown, 0.81 + rnd(i, 83) * 0.23);
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    tri(o, 'plinth', base[j], base[k], top[k], color);
    tri(o, 'plinth', base[j], top[k], top[j], color);
  }
  tri(o, 'plinth', top[0], top[1], top[2], tint(color, 0.91));
  tri(o, 'plinth', top[0], top[2], top[3], tint(color, 0.96));
}
function falls(o, level) {
  if (level < 1) return;
  for (const m of site.towers) {
    const n = level === 1 ? 6 : level === 2 ? 22 : 43;
    for (let i = 0; i < n; i++) {
      const x = m.x - m.halfX - 1.14 - rnd(i, m.seed + 22) * 3.9;
      const z = m.z + (rnd(i, m.seed + 19) - 0.49) * m.halfZ * 2.85;
      const y = Math.max(0.28, ground(x, z));
      const h = 0.148 + rnd(i, m.seed) * 0.523,
        w = 0.18 + 0.38 * rnd(i, 81),
        l = 0.18 + 0.27 * rnd(i, 98);
      block(o, i + m.seed, x, y, z, w, l, h, rnd(i, m.seed + 7) * Math.PI);
    }
  }
}
function build(out, level) {
  const {
    outer: [W, E, N, S],
    inner: [w, e, n, s],
  } = site;
  perimeter(
    out,
    ring((W + E) * 0.5, (N + S) * 0.5, (E - W) * 0.5 - 0.25, (S - N) * 0.5 - 0.28),
    false,
    level,
  );
  perimeter(out, ring((w + e) * 0.5, (n + s) * 0.5, (e - w) * 0.5, (s - n) * 0.5), true, level);
  westRemains(out, level);
  terrace(out, level);
  for (const row of site.towers) {
    mainWalls(out, row, level);
    brokenCrown(out, row, level);
  }
  for (const [i, position] of site.annexes.entries()) annex(out, level, position, i === 1);
  falls(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
