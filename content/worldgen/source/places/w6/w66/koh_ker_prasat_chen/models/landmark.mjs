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
  sandstone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
};

const stone = [rgb('564c40'), rgb('665747'), rgb('5c5949'), rgb('4f4d3d')];
const brick = [rgb('98745c'), rgb('865c47'), rgb('855b48'), rgb('785644')];
const sand = rgb('938571');
const moss = rgb('676a45');
const mortar = rgb('454031');
const groundStone = rgb('6e604d');
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (base, t) => base.map((value) => Math.min(0.99, value * t));
const rand = (i, j) =>
  (((Math.imul(i + 109, 1831557209) ^ Math.imul(j + 17, 691776143)) >>> 0) % 9137) / 9136;
const { east, south } = site.axes;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const xyz = (x, y, z) => {
  const p = xz(x, z);
  return [p[0], y, p[1]];
};
const rectangle = (x, z, w, l) =>
  [
    [x - w, z - l],
    [x - w, z + l],
    [x + w, z + l],
    [x + w, z - l],
  ].map((p) => xz(...p));
const F = (x, z, a, b) => wallFace(xz(x, z), xz(a, b));
const edge = (loop, i) => wallFace(loop[i], loop[(i + 1) % loop.length]);
const { first, spacing, values } = site.groundGrid;

function ground(x, z) {
  const u = (x - first) / spacing;
  const v = (z - first) / spacing;
  const i = Math.max(0, Math.min(values.length - 2, Math.floor(u)));
  const j = Math.max(0, Math.min(values.length - 2, Math.floor(v)));
  return (
    lerp(
      lerp(values[j][i], values[j][i + 1], u - i),
      lerp(values[j + 1][i], values[j + 1][i + 1], u - i),
      v - j,
    ) - site.terrainDatum
  );
}

function slab(out, slot, x, z, w, l, bottom, top, color) {
  extrude(withFootprintCaps(out), slot, rectangle(x, z, w, l), bottom, top, color);
}

function masonry(out, slot, f, a, b, floor, height, thickness, level, seed) {
  const colors = slot === 'brick' ? brick : stone;
  const y = floor + height;
  const c = colors[seed % colors.length];
  fbox(out, slot, f, a, b, floor, y, -thickness, 0, level < 2 ? c : tint(mortar, 0.87));
  if (level < 2) return;
  const width = slot === 'brick' ? (level === 3 ? 0.49 : 0.68) : level === 3 ? 0.66 : 1.12;
  const rise = slot === 'brick' ? (level === 3 ? 0.22 : 0.42) : level === 3 ? 0.44 : 0.71;
  const columns = Math.max(1, Math.round((b - a) / width));
  const courses = Math.max(1, Math.round(height / rise));
  for (let j = 0; j < courses; j++) {
    const z = lerp(floor, y, j / courses) + 0.017;
    const w = lerp(floor, y, (j + 1) / courses) - 0.013;
    const stagger = j % 2 === 0 ? 0 : 0.46;
    for (let i = 0; i <= columns; i++) {
      const k = i + j * 59;
      const u = Math.max(a, lerp(a, b, (i - stagger) / columns)) + 0.018;
      const v = Math.min(b, lerp(a, b, (i + 1 - stagger) / columns)) - 0.017;
      if (v - u < 0.05 || w - z < 0.04) continue;
      const offset = 0.016 + 0.042 * rand(seed, k + 12);
      const shade = 0.86 + rand(seed, k) * 0.23;
      const color =
        rand(k, seed + 24) > 0.91 && slot !== 'brick'
          ? tint(moss, shade)
          : tint(colors[(seed + i + 3 * j) % colors.length], shade);
      const bevel = Math.min(0.032, (v - u) * 0.12, (w - z) * 0.18);
      const front = [
        f.P(u + bevel, z + bevel, offset),
        f.P(v - bevel, z + bevel, offset),
        f.P(v - bevel, w - bevel, offset),
        f.P(u + bevel, w - bevel, offset),
      ];
      quad4(out, slot, ...front, color);
      if (level !== 3) continue;
      const back = [f.P(u, z, 0), f.P(v, z, 0), f.P(v, w, 0), f.P(u, w, 0)];
      for (let p = 0; p < 4; p++) {
        const q = (p + 1) % 4;
        quad4(out, slot, back[p], back[q], front[q], front[p], tint(color, 0.82 + 0.05 * p));
      }
    }
  }
}

function door(out, f, center, y, width, height, level, closed) {
  if (closed)
    fbox(
      out,
      'laterite',
      f,
      center - width,
      center + width,
      y + 0.07,
      y + height,
      0.026,
      0.104,
      tint(mortar, 0.77),
    );
  for (const k of [-1, 1]) {
    const x = center + k * (width + 0.13);
    fbox(
      out,
      'sandstone',
      f,
      x - 0.135,
      x + 0.135,
      y,
      y + height + 0.08,
      -0.035,
      0.246,
      tint(sand, 0.89),
    );
    if (level < 2) continue;
    for (const h of [0.09, 0.24, height - 0.23, height - 0.09]) {
      fbox(
        out,
        'sandstone',
        f,
        x - 0.161,
        x + 0.161,
        y + h,
        y + h + 0.071,
        0.184,
        0.296,
        tint(sand, 0.92),
      );
    }
  }
  fbox(
    out,
    'sandstone',
    f,
    center - width - 0.31,
    center + width + 0.31,
    y + height,
    y + height + 0.395,
    -0.045,
    0.304,
    sand,
  );
  if (level < 2) return;
  for (const h of [0.043, 0.318]) {
    fbox(
      out,
      'sandstone',
      f,
      center - width - 0.36,
      center + width + 0.36,
      y + height + h,
      y + height + h + 0.043,
      0.29,
      0.337,
      tint(sand, 0.92),
    );
  }
  const n = level === 3 ? 13 : 7;
  for (let i = 0; i < n; i++) {
    const x = center + (2 * width + 0.24) * ((i + 0.5) / n - 0.5);
    const H = y + height + 0.227;
    const a = f.P(x - 0.062, H, 0.309),
      b = f.P(x, H - 0.075, 0.342),
      c = f.P(x + 0.068, H, 0.325),
      d = f.P(x + 0.004, H + 0.058, 0.352);
    tri(out, 'sandstone', a, b, c, tint(sand, 0.76 + rand(i, 23) * 0.13));
    tri(out, 'sandstone', a, c, d, tint(sand, 0.91 + rand(i, 14) * 0.12));
  }
}

function floor(out, level) {
  const {
    center: [x, z],
    width,
    length,
    deck,
  } = site.terrace;
  slab(out, 'base', x, z, width / 2, length / 2, -0.85, level === 0 ? deck : 0.36, groundStone);
  if (level > 0) {
    slab(out, 'laterite', x, z, width / 2 - 0.07, length / 2 - 0.11, 0.36, 0.61, stone[1]);
    slab(
      out,
      'base',
      x + 0.05,
      z,
      width / 2 - 0.25,
      length / 2 - 0.22,
      0.61,
      deck,
      tint(groundStone, 0.99),
    );
  }
  const approach = F(x + width / 2 - 0.08, z + length / 2, x + width / 2 - 0.08, z - length / 2);
  for (const t of site.towers) {
    const portal = z + length / 2 - t.z;
    const n = level < 2 ? 1 : 4;
    for (let i = 0; i < n; i++) {
      const y = lerp(deck, 0.16, i / n);
      fbox(
        out,
        'base',
        approach,
        portal - 1.44 + i * 0.034,
        portal + 1.39 - i * 0.037,
        -0.38,
        y,
        i * 0.39,
        (i + 1) * 0.39 + 0.006,
        tint(groundStone, 0.93 + 0.035 * i),
      );
    }
    slab(
      out,
      'base',
      t.x,
      t.z,
      t.halfX + 0.36,
      t.halfZ + 0.35,
      deck - 0.019,
      t.step,
      tint(groundStone, 0.85),
    );
  }
}

function brokenTower(out, row, level) {
  const { x, z, halfX, halfZ, step, portals, cap, damage, seed } = row;
  const W = rectangle(x, z, halfX, halfZ);
  for (let side = 0; side < 4; side++) {
    const f = edge(W, side);
    const mid = f.length / 2;
    const upper = cap[side];
    const thickness = 0.98;
    if (side === 2) {
      const opening = 0.73;
      const head = step + 1.97;
      for (const [a, b, h, j] of [
        [0.02, mid - opening, portals[0], 0],
        [mid + opening, f.length - 0.018, portals[1], 1],
      ]) {
        masonry(out, 'laterite', f, a, b, step, h - step, thickness, level, seed + side + j);
      }
      if (level > 0) door(out, f, mid, step + 0.01, opening - 0.012, head - step, level, false);
      else
        fbox(
          out,
          'sandstone',
          f,
          mid - opening - 0.13,
          mid + opening + 0.13,
          head,
          head + 0.29,
          -0.17,
          0.143,
          sand,
        );
      if (portals[0] > head + 1.25) {
        masonry(
          out,
          'laterite',
          f,
          mid - opening,
          mid + opening,
          head + 0.32,
          portals[0] - head - 0.86,
          thickness,
          level,
          seed + 7,
        );
        masonry(
          out,
          'laterite',
          f,
          mid - 0.7,
          mid + 0.4,
          portals[0] - 0.59,
          0.64,
          thickness * 0.83,
          level,
          seed + 14,
        );
      }
    } else {
      const a = side === 1 ? 0.035 : 0.012;
      const b = side === 1 ? f.length - damage : f.length - 0.025;
      const e = upper - (side === 0 ? 0.58 : 0.82);
      masonry(out, 'laterite', f, a, b, step, e - step, thickness, level, seed + 5 * side);
      const crestStart = side === 3 ? damage * 1.9 : 0.21;
      const crestEnd = b - (side === 0 ? 0.63 : 0.94);
      masonry(
        out,
        'laterite',
        f,
        crestStart,
        crestEnd,
        e,
        upper - e,
        thickness * 0.92,
        level,
        seed + 5 * side + 2,
      );
      if (level > 0) door(out, f, mid, step + 0.054, 0.63, 1.82, level, true);
      if (level > 0) {
        fbox(
          out,
          'laterite',
          f,
          a + 0.032,
          b - 0.046,
          step + 0.039,
          step + 0.169,
          -0.018,
          0.173,
          tint(groundStone, 0.78),
        );
      }
    }
    if (level > 1) crownFragments(out, f, row, side, level);
  }
  if (level === 0) return;
  // Corbelled courses remain attached to the north wall, around its broken return.
  for (let k = 0; k < (level === 1 ? 2 : 4); k++) {
    const H = cap[3] + 0.23 * k - 0.21;
    slab(
      out,
      'laterite',
      x + halfX * 0.19 - k * 0.105,
      z - halfZ + 0.49 + k * 0.046,
      0.73 - 0.07 * k,
      0.48 - 0.048 * k,
      H,
      H + 0.26,
      tint(stone[(seed + k) % stone.length], 0.94),
    );
  }
}

function crownFragments(out, f, row, side, level) {
  const { cap, portals, seed } = row;
  const n = level === 3 ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const r = rand(seed + side, i);
    if (r < 0.33) continue;
    const a = (f.length * (i + 0.11)) / n;
    const b = (f.length * (i + 0.89)) / n;
    if (side === 2 && a < f.length * 0.65 && b > f.length * 0.34) continue;
    if (side === 1 && b > f.length - row.damage) continue;
    const crestStart = side === 3 ? row.damage * 1.9 : 0.21;
    const crestEnd = f.length - (side === 1 ? row.damage : 0.025) - (side === 0 ? 0.63 : 0.94);
    const cut = a >= crestStart && b <= crestEnd ? 0.023 : side === 0 ? 0.58 : 0.82;
    const H = side === 2 ? (i < n / 2 ? portals[0] : portals[1]) : cap[side] - cut;
    const z = r > 0.81 ? 0.25 : 0.11;
    const c = rand(i, seed) > 0.85 ? moss : stone[(seed + i) % stone.length];
    fbox(
      out,
      'laterite',
      f,
      a,
      b,
      H - 0.13,
      H + z,
      -0.78 + r * 0.19,
      -0.065,
      tint(c, 0.86 + r * 0.17),
    );
  }
}

function library(out, x, z, level, index) {
  const y = ground(x, z);
  const w = 2.8,
    l = 1.96;
  slab(out, 'base', x, z, w + 0.24, l + 0.22, y - 0.51, y + 0.26, groundStone);
  const W = rectangle(x, z, w, l);
  const heights = index === 0 ? [1.71, 2.06, 1.34, 1.6] : [1.04, 1.45, 2.21, 2.53];
  for (let j = 0; j < 4; j++) {
    const f = edge(W, j),
      H = heights[j];
    if (j === 0) {
      const m = f.length * 0.5;
      masonry(out, 'brick', f, 0.022, m - 0.66, y + 0.26, H, 0.64, level, 49 + index);
      masonry(
        out,
        'brick',
        f,
        m + 0.65,
        f.length - 0.029,
        y + 0.26,
        H * 0.81,
        0.64,
        level,
        50 + index,
      );
      if (level >= 1) {
        fbox(
          out,
          'sandstone',
          f,
          m - 0.81,
          m - 0.65,
          y + 0.22,
          y + H + 0.18,
          -0.047,
          0.123,
          tint(sand, 0.79),
        );
        fbox(
          out,
          'sandstone',
          f,
          m + 0.63,
          m + 0.79,
          y + 0.22,
          y + H * 0.81 + 0.18,
          -0.05,
          0.129,
          tint(sand, 0.87),
        );
      }
    } else {
      masonry(
        out,
        'brick',
        f,
        0.03,
        f.length - 0.026,
        y + 0.245,
        H,
        0.67,
        level,
        51 + 3 * j + index,
      );
      if (level >= 1)
        masonry(
          out,
          'brick',
          f,
          f.length * (index === 1 ? 0.22 : 0.37),
          f.length * 0.86,
          y + H + 0.245,
          0.37,
          0.48,
          level,
          68 + j + index,
        );
    }
  }
}

function enclosure(out, [w, e, n, s], level, inner) {
  const loop = rectangle((w + e) / 2, (n + s) / 2, (e - w) / 2, (s - n) / 2);
  const gates = site.enclosure.axisZ;
  for (let j = 0; j < 4; j++) {
    const f = edge(loop, j);
    const pad = j % 2 === 0 ? (j === 0 ? gates - n : s - gates) : f.length * 0.5;
    const chunks =
      level === 0 ? 2 : level === 1 ? 8 : Math.round(f.length / (level === 2 ? 4.4 : 2.7));
    for (let i = 0; i < chunks; i++) {
      const a = (f.length * i) / chunks;
      const b = (f.length * (i + 1)) / chunks;
      const r = rand(i, j + (inner ? 4 : 16));
      if (!inner && level > 0 && (r < 0.27 || (j % 2 === 1 && i === 0))) continue;
      const intervals =
        j % 2 === 0
          ? [
              [a, Math.min(b, pad - 2.41)],
              [Math.max(a, pad + 2.41), b],
            ]
          : [[a, b]];
      for (const [from, to] of intervals) {
        if (to - from < 0.52) continue;
        const xzMid = f.P((from + to) / 2, 0, -0.43);
        const u = east[0] * xzMid[0] + east[1] * xzMid[2];
        const v = south[0] * xzMid[0] + south[1] * xzMid[2];
        const y = ground(u, v) - 0.27;
        const h = (inner ? 0.84 : 0.32) + r * (inner ? 0.93 : 0.41);
        fbox(
          out,
          'laterite',
          f,
          from + 0.059,
          to - 0.056,
          y,
          y + h,
          -0.79,
          0.031,
          tint(stone[(i + j) % stone.length], 0.9 + r * 0.16),
        );
        if (level >= 2 && r > 0.19) {
          fbox(
            out,
            'sandstone',
            f,
            from + 0.104,
            to - 0.101,
            y + h - 0.046,
            y + h + 0.086,
            -0.64,
            -0.054,
            tint(groundStone, 0.81 + r * 0.17),
          );
        }
      }
    }
  }
  for (const [i, x] of [w, e].entries()) {
    const y = ground(x, gates);
    if (!inner) {
      slab(out, 'base', x, gates, 2.26, 2.76, y - 0.61, y + 0.24, groundStone);
      if (level > 0)
        slab(out, 'base', x, gates, 3.13, 1.4, y - 0.16, y + 0.32, tint(groundStone, 0.87));
      continue;
    }
    for (const k of [-1, 1]) {
      const z = gates + k * 1.98;
      slab(out, 'base', x, z, 1.55, 0.7, y - 0.55, y + 0.24, groundStone);
      const G = F(x + 0.98, z + 0.63, x + 0.98, z - 0.63);
      const H = 0.9 + 0.34 * i + 0.53 * Number(k === 1);
      masonry(
        out,
        'brick',
        G,
        0.014,
        G.length - 0.014,
        y + 0.23,
        H,
        1.89,
        level,
        71 + i + Number(k === 1),
      );
      if (level > 0)
        fbox(
          out,
          'sandstone',
          G,
          0.068,
          G.length - 0.074,
          y + H + 0.195,
          y + H + 0.307,
          -1.51,
          0.116,
          tint(sand, 0.86),
        );
    }
  }
}

function collapsedBlocks(out, level) {
  if (level === 0) return;
  for (const m of site.towers) {
    const count = [0, 5, 27, 47][level];
    for (let i = 0; i < count; i++) {
      const x = m.x + 2.4 + rand(i, m.seed) * 5.12;
      const z = m.z + (rand(i, m.seed + 11) - 0.5) * 8.2;
      if (Math.abs(z - m.z) < 0.77 && x < m.x + m.halfX + 2.16) continue;
      const y =
        x < site.terrace.center[0] + site.terrace.width / 2
          ? site.terrace.deck
          : ground(x, z) - 0.048;
      const h = 0.145 + rand(i, m.seed + 12) * 0.47;
      const w = 0.128 + rand(i, m.seed + 14) * 0.39;
      const a = rand(i, m.seed + 7) * Math.PI;
      const cs = Math.cos(a),
        sn = Math.sin(a);
      const P = (u, v, k) => xyz(x + u * cs - v * sn, y + k, z + u * sn + v * cs);
      const ring = [
        [-w, -0.74 * w],
        [-w, 0.74 * w],
        [w, 0.74 * w],
        [w, -0.74 * w],
      ];
      const base = ring.map((p) => P(...p, 0));
      const top = ring.map(([u, v], j) =>
        P(
          u * (0.71 + 0.24 * rand(i, j)),
          v * (0.79 + 0.14 * rand(j, i)),
          h * (0.68 + 0.32 * rand(j, i + 1)),
        ),
      );
      const color = tint(i % 9 === 0 ? moss : stone[i % stone.length], 0.8 + rand(i, 29) * 0.24);
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        tri(out, 'base', base[j], base[k], top[k], color);
        tri(out, 'base', base[j], top[k], top[j], color);
      }
      tri(out, 'base', top[0], top[1], top[2], tint(color, 0.96));
      tri(out, 'base', top[0], top[2], top[3], color);
    }
  }
}

function build(out, level) {
  enclosure(out, site.enclosure.modeledOuter, level, false);
  enclosure(out, site.enclosure.mappedInner, level, true);
  floor(out, level);
  for (const row of site.towers) brokenTower(out, row, level);
  for (const [i, [x, z]] of site.libraries.entries()) library(out, x, z, level, i);
  collapsedBlocks(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
