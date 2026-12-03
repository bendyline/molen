import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  shadow: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'guangta-shaded-opening',
    roughness: 0.94,
  },
};
const C = {
  white: rgb('c9c9b7'),
  base: rgb('b1b2a3'),
  trim: rgb('bfbb9e'),
  green: rgb('64735c'),
  bright: rgb('849277'),
  stone: rgb('a5a393'),
  dullRoof: rgb('646a5c'),
  dark: rgb('646458'),
  gold: rgb('ad9564'),
  shadow: rgb('55554b'),
  brick: rgb('a97764'),
  wine: rgb('9b5650'),
  darkBrick: rgb('875348'),
  wood: rgb('a15d52'),
  shadedWood: rgb('765047'),
};
const F = facade([0, 0], site.frame.axis);
const P = (u, y, v) => F.P(u, y, -v);
const xz = (u, v) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const interp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => interp(x, b[i], t));
const rect = (u, v, w, d) => [
  [u - w, v + d],
  [u + w, v + d],
  [u + w, v - d],
  [u - w, v - d],
];
const shell = (out, slot, a, b, low, high, d0, d1, color) =>
  fbox(out, slot, F, a, b, low, high, -d1, -d0, color);
const faceAt = (u, v) => facade(xz(u, v), F.along);
const slat = (out, slot, f, a, b, lo, hi, d, c) =>
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);

function lightTower(out, level) {
  const t = site.light,
    r = t.radius,
    y = t.base;
  const profile = (values, c) => values.map((i) => [y + i[0], r * i[1] * c, r * i[1] * c]);
  const select = (values, items) => items.map((i) => values[i]);
  const height = level === 0 ? select(t.profile, [0, 2, 4, 5, 7, 9]) : t.profile;
  const stem = level === 0 ? select(t.stem, [0, 1, 3, 6, 8, 10, 12]) : t.stem;
  const side = [9, 16, 25, 36][level];
  lathe(
    out,
    'plaster',
    t.center,
    [
      [y - 0.46, r, r],
      [y + 0.18, r, r],
    ],
    side,
    C.base,
  );
  lathe(out, 'plaster', t.center, profile(height, 1), side, C.white);
  lathe(out, 'plaster', t.center, profile(stem, 1), [8, 12, 16, 24][level], C.white);
  if (level > 0) {
    lathe(
      out,
      'stone',
      t.center,
      profile(
        [
          [25.13, 0.76],
          [25.45, 0.778],
          [25.63, 0.777],
        ],
        1,
      ),
      side,
      C.trim,
    );
    lathe(
      out,
      'stone',
      t.center,
      profile(
        [
          [30.86, 0.452],
          [31.05, 0.459],
          [31.2, 0.416],
          [31.31, 0.42],
        ],
        1,
      ),
      8,
      C.trim,
    );
    for (const [theta, z, w, h] of t.slits) {
      const arr = z > 25 ? t.stem : t.profile;
      const hi = arr.findIndex((l) => l[0] > z);
      if (hi <= 0) continue;
      const [a, b] = [arr[hi - 1], arr[hi]],
        sz = r * interp(a[1], b[1], (z - a[0]) / (b[0] - a[0])) + 0.016;
      const origin = [t.center[0] + sz * Math.cos(theta), t.center[1] + sz * Math.sin(theta)];
      const F = facade(origin, [Math.sin(theta), -Math.cos(theta)]);
      slat(out, 'shadow', F, -w / 2, w / 2, y + z, y + z + h, 0.018, C.shadow);
      if (level >= 2)
        fbox(
          out,
          'stone',
          F,
          -w / 2 - 0.055,
          w / 2 + 0.055,
          y + z - 0.033,
          y + z + 0.033,
          0,
          0.095,
          C.base,
        );
    }
    if (level >= 2) {
      const y0 = y + 1.75;
      for (const d of [5.03, 9.1, 14, 19.5]) {
        const t = (d - 2.4) / (24.54 - 2.4),
          radius = r * interp(0.989, 0.699, t) + 0.004;
        lathe(
          out,
          'stone',
          site.light.center,
          [
            [y0 + d - 0.12, radius, radius],
            [y0 + d - 0.08, radius, radius],
          ],
          side,
          C.base,
        );
      }
    }
  }
}

function tiledRoof(
  out,
  u,
  v,
  w,
  d,
  y,
  rise,
  level,
  { rotated = false, green = true, showRafters = false } = {},
) {
  const nx = [1, 2, 3, 5][level],
    ny = [1, 2, 3, 5][level];
  const topX = rotated ? 0.057 : w * 0.718,
    topD = rotated ? d * 0.718 : 0.057;
  const layers = Array.from({ length: nx + 1 }, (_, j) => {
    const t = j / nx;
    const corners = rect(u, v, interp(w, topX, t), interp(d, topD, t));
    return corners.flatMap((a, i) =>
      Array.from({ length: ny }, (_, n) => {
        const s = n / ny,
          [x, z] = mix(a, corners[(i + 1) % 4], s);
        const curl = (1 - t) * (1 - t) * Math.pow(Math.abs(2 * s - 1), 3) * 0.48;
        return P(x, y + rise * Math.pow(t, 1.65) + curl, z);
      }),
    );
  });
  const tile = green ? C.green : C.dullRoof;
  for (let j = 1; j < layers.length; j++) {
    for (const [i, a] of layers[j - 1].entries()) {
      const k = (i + 1) % layers[j].length;
      quad4(out, 'tile', a, layers[j][i], layers[j][k], layers[j - 1][k], tile);
    }
  }
  const lip = layers[0];
  for (const [i, a] of lip.entries()) {
    const b = lip[(i + 1) % lip.length];
    const down = (p) => [p[0], p[1] - 0.21, p[2]];
    quad4(out, 'tile', down(b), down(a), a, b, green ? C.bright : tile);
    if (level === 0) continue;
    const inner = (p) => mix(P(u, y - 0.51, v), [p[0], y - 0.34, p[2]], 0.72);
    quad4(out, 'timber', down(a), down(b), inner(b), inner(a), C.shadedWood);
    if (level >= 2 && showRafters) {
      const L = Math.hypot(a[0] - b[0], a[2] - b[2]),
        n = Math.max(2, Math.ceil(L / (level === 3 ? 0.5 : 0.83)));
      for (let j = 0; j < n; j++) {
        const p = mix(a, b, (j + 0.5) / n);
        beam(out, 'timber', inner(p), down(p), 0.151, 0.134, j % 3 === 0 ? C.wood : C.shadedWood);
      }
    }
  }
  const A = rotated ? P(u, y + rise, v - topD) : P(u - topX, y + rise, v);
  const B = rotated ? P(u, y + rise, v + topD) : P(u + topX, y + rise, v);
  if (level > 0) beam(out, 'tile', A, B, 0.18, 0.22, tile);
  else {
    const ridge = layers.at(-1);
    quad4(out, 'tile', ridge[3], ridge[2], ridge[1], ridge[0], tile);
  }
  if (level >= 1 && showRafters) {
    for (const s of [-1, 1]) {
      const point = (t, h) =>
        rotated ? P(u, y + rise + h, v + s * t) : P(u + s * t, y + rise + h, v);
      const d = rotated ? topD : topX;
      beam(out, 'tile', point(d - 0.49, 0.07), point(d, 0.26), 0.18, 0.18, tile);
      beam(out, 'tile', point(d, 0.22), point(d + 0.28, 0.61), 0.14, 0.146, C.bright);
      if (level >= 2 && green)
        beam(out, 'tile', point(d + 0.23, 0.59), point(d + 0.26, 0.8), 0.116, 0.116, C.bright);
    }
  }
}

function plaque(out, f, u, y, w, h, level) {
  fbox(out, 'timber', f, u - w / 2, u + w / 2, y, y + h, -0.013, 0.113, C.shadedWood);
  const a = w / 2 - 0.078;
  slat(out, 'stone', f, u - a, u + a, y + 0.059, y + h - 0.06, 0.116, C.trim);
  if (level >= 2) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x = u + ((i + 0.5 - n / 2) * w * 0.8) / n;
      slat(out, 'timber', f, x - 0.023, x + 0.023, y + 0.13, y + h - 0.16, 0.119, C.gold);
    }
  }
}

function gate(out, item, level, inner) {
  const { u, v, grade: y, width: w, depth: d } = item,
    start = v - d / 2;
  const f = faceAt(u - w / 2, start);
  if (inner) {
    openArcade(
      out,
      { ...f, length: w },
      {
        count: 1,
        bottom: y - 1.25,
        top: y + 3.92,
        spring: y + 2.0,
        depth: d,
        slot: 'stone',
        color: C.stone,
        steps: [4, 6, 9, 12][level],
        openRatio: 0.17,
      },
    );
    shell(
      out,
      'timber',
      u - w / 2 - 0.27,
      u + w / 2 + 0.27,
      y + 3.88,
      y + 4.19,
      start - 0.11,
      v + d / 2 + 0.11,
      C.wood,
    );
    if (level > 0) plaque(out, f, w / 2, y + 3.63, 2.43, 0.57, level);
  } else {
    const open = 1.37,
      postWidth = w / 2 + 0.49;
    const y0 = y - 1.25;
    for (const sign of [-1, 1]) {
      const a = sign < 0 ? u - postWidth : u + open,
        b = sign < 0 ? u - open : u + postWidth;
      shell(out, 'brick', a, b, y0, y + 3.98, start, v + d / 2, C.brick);
      if (level >= 2) {
        const mid = (a + b) * 0.5;
        shell(
          out,
          'stone',
          mid - 0.2,
          mid + 0.2,
          y + 0.07,
          y + 1.6,
          start - 0.08,
          start + 0.17,
          C.trim,
        );
      }
    }
    shell(
      out,
      'timber',
      u - w / 2 - 0.47,
      u + w / 2 + 0.47,
      y + 2.86,
      y + 4.03,
      start,
      v + d / 2,
      C.shadedWood,
    );
    if (level > 0) plaque(out, f, w / 2, y + 3.08, 2.18, 0.66, level);
  }
  const roofY = y + (inner ? 4.16 : 3.9);
  tiledRoof(out, u, v, w / 2 + 0.9, d / 2 + 0.67, roofY, inner ? 1.72 : 1.48, level, {
    showRafters: true,
  });
  if (inner) {
    shell(
      out,
      'timber',
      u - w * 0.36,
      u + w * 0.36,
      roofY + 0.23,
      roofY + 2.49,
      v - d * 0.32,
      v + d * 0.32,
      C.wood,
    );
    tiledRoof(out, u, v, w * 0.42, d * 0.45, roofY + 2.43, 1.51, level, { showRafters: true });
  }
}
function streetWall(out, level) {
  const points = site.walls;
  for (const [i, a] of points.slice(0, -1).entries()) {
    const b = points[i + 1];
    if (a.u < 0 && b.u > 0) continue;
    const h = i >= 6 ? 2.79 : 3.29;
    const wine = i >= 2 && i <= 5,
      d = 0.38;
    const point = (t, y, back) =>
      P(interp(a.u, b.u, t), interp(a.grade, b.grade, t) + y, interp(a.v, b.v, t) + back);
    for (const [j, behind] of [0, d].entries()) {
      const Q = (a, b, x, y) =>
        quad4(
          out,
          'brick',
          point(a, x, behind),
          point(b, x, behind),
          point(b, y, behind),
          point(a, y, behind),
          wine ? C.wine : C.brick,
        );
      const lo = j === 0 ? 0 : 1,
        hi = 1 - lo;
      Q(lo, hi, -0.65, h);
    }
    quad4(
      out,
      'tile',
      point(0, h, -0.13),
      point(1, h, -0.13),
      point(1, h + 0.12, d + 0.13),
      point(0, h + 0.12, d + 0.13),
      C.green,
    );
    if (level >= 1) {
      const w = i % 2 === 1 ? 0.27 : 0.22;
      shell(
        out,
        'brick',
        a.u - w,
        a.u + w,
        a.grade - 0.47,
        a.grade + h + 0.16,
        a.v - 0.17,
        a.v + d + 0.15,
        wine ? C.darkBrick : C.brick,
      );
      shell(
        out,
        'tile',
        a.u - w - 0.08,
        a.u + w + 0.08,
        a.grade + h + 0.1,
        a.grade + h + 0.22,
        a.v - 0.25,
        a.v + d + 0.22,
        C.bright,
      );
      if (level >= 2 && !wine) {
        const n = Math.max(1, Math.floor((b.u - a.u - 1.32) / 0.28));
        for (let j = 0; j < n; j++) {
          const t = (j + 0.7) / (n + 1),
            m = (b.u - a.u) * t,
            g = interp(a.grade, b.grade, t);
          const f = faceAt(a.u + m, interp(a.v, b.v, t) - 0.015);
          slat(out, 'shadow', f, -0.082, 0.082, g + h - 0.69, g + h - 0.28, 0.008, C.shadow);
          fbox(out, 'tile', f, -0.035, 0.044, g + h - 0.68, g + h - 0.3, 0.026, 0.078, C.green);
        }
      }
    }
  }
}

function rooms(out, item, level) {
  const { u, v, width: w, depth: d, eave, grade: y, rise, kind, roofCount } = item;
  const a = u - w / 2,
    b = u + w / 2,
    c = v - d / 2,
    k = v + d / 2;
  const frontOpen = kind === 'corridor' || kind === 'hall' || kind === 'moon';
  const col = kind === 'service' ? C.brick : C.stone;
  const side = kind === 'service' ? 'brick' : 'plaster';
  shell(out, 'stone', a - 0.15, b + 0.15, y - 3.4, y + 0.14, c - 0.13, k + 0.14, C.stone);
  if (kind === 'corridor') {
    const n = level === 0 ? 1 : Math.max(3, Math.round(d / 2.34));
    const back = u > 0 ? b : a;
    shell(out, 'brick', back - 0.16, back + 0.16, y + 0.14, y + eave, c, k, C.brick);
    for (let i = 0; i <= n; i++) {
      const v1 = interp(c + 0.16, k - 0.16, i / n),
        face = u > 0 ? a : b;
      shell(
        out,
        'timber',
        face - 0.105,
        face + 0.105,
        y + 0.15,
        y + eave,
        v1 - 0.112,
        v1 + 0.112,
        C.wood,
      );
    }
  } else {
    shell(out, side, a, b, y + 0.12, y + eave, frontOpen ? c + d * 0.185 : c, k, col);
    const n = level === 0 ? 1 : kind === 'hall' ? 7 : kind === 'moon' ? 5 : 3;
    for (let i = 0; i <= n; i++) {
      const x = interp(a + 0.22, b - 0.22, i / n);
      if (frontOpen) {
        shell(
          out,
          'timber',
          x - 0.113,
          x + 0.113,
          y + 0.23,
          y + eave,
          c + 0.038,
          c + 0.293,
          C.wood,
        );
        if (level >= 2)
          shell(out, 'stone', x - 0.19, x + 0.19, y + 0.14, y + 0.47, c - 0.034, c + 0.36, C.trim);
      }
      if (i === n || level === 0) continue;
      const f = faceAt(x + (b - a - 0.44) / n / 2, frontOpen ? c + d * 0.185 : c);
      const hw = kind === 'hall' ? 1.02 : 0.78;
      slat(out, 'shadow', f, -hw, hw, y + 0.95, y + eave - 0.97, 0.026, C.shadow);
      if (level >= 2) {
        const bars = kind === 'hall' ? 7 : 5;
        for (let j = 0; j < bars; j++) {
          const u = interp(-hw, hw, (j + 0.5) / bars);
          slat(
            out,
            'timber',
            f,
            u - 0.042,
            u + 0.042,
            y + 0.98,
            y + eave - 0.98,
            0.035,
            C.shadedWood,
          );
        }
        fbox(out, 'timber', f, -hw - 0.12, hw + 0.12, y + 0.86, y + 0.99, -0.04, 0.17, C.wood);
      }
    }
  }
  if (frontOpen && kind !== 'corridor') {
    shell(
      out,
      'timber',
      a - 0.09,
      b + 0.09,
      y + eave - 0.35,
      y + eave + 0.06,
      c - 0.03,
      c + 0.36,
      C.wood,
    );
    if (level >= 1)
      plaque(out, faceAt(u, c), 0, y + eave - 0.91, kind === 'hall' ? 3.78 : 2.38, 0.67, level);
  }
  tiledRoof(out, u, v, w / 2 + 0.64, d / 2 + 0.56, y + eave, rise, level, {
    rotated: kind === 'corridor',
    green: kind !== 'service',
    showRafters: frontOpen && kind !== 'corridor',
  });
  if (roofCount === 2) {
    shell(
      out,
      'timber',
      a + w * 0.16,
      b - w * 0.16,
      y + eave + 0.16,
      y + eave + 1.55,
      c + d * 0.155,
      k - d * 0.155,
      C.wood,
    );
    tiledRoof(out, u, v, w * 0.396, d * 0.442, y + eave + 1.52, 1.92, level, { showRafters: true });
  }
}

function courtDetails(out, level) {
  if (level === 0) return;
  for (const { u, v, width, length, base, top } of site.stairs) {
    const n = Math.max(2, Math.ceil((top - base) / 0.175));
    for (let i = 0; i < n; i++) {
      const y = interp(base, top, (i + 1) / n);
      shell(
        out,
        'stone',
        u - width / 2,
        u + width / 2,
        y - 0.4,
        y,
        v - length / 2 + (length * i) / n,
        v - length / 2 + (length * (i + 1)) / n + 0.016,
        C.stone,
      );
    }
  }
  for (const { u, v, grade: y, scale: s } of site.stele) {
    shell(
      out,
      'stone',
      u - 0.88 * s,
      u + 0.88 * s,
      y - 0.51,
      y + 0.38 * s,
      v - 0.56 * s,
      v + 0.56 * s,
      C.stone,
    );
    shell(
      out,
      'stone',
      u - 0.55 * s,
      u + 0.55 * s,
      y + 0.38 * s,
      y + 2.12 * s,
      v - 0.29 * s,
      v + 0.29 * s,
      C.base,
    );
    if (level >= 2) {
      const f = faceAt(u, v - 0.3 * s);
      for (let i = 0; i < 5; i++)
        slat(
          out,
          'shadow',
          f,
          i * 0.163 - 0.36,
          i * 0.163 - 0.33,
          y + 0.7 * s,
          y + 1.82 * s,
          0.007,
          C.dark,
        );
    }
  }
}

function build(out, level) {
  lightTower(out, level);
  streetWall(out, level);
  gate(out, site.entry, level, false);
  gate(out, site.inner, level, true);
  for (const item of site.dwellings) rooms(out, item, level);
  courtDetails(out, level);
}

export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
