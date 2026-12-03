import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import paving from '../paving-triangulation.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.94 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.91 },
  leaf: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36 },
};
const {
  frame: { axis, front },
  fountain,
  trees,
  bedRings,
  gradeGrid,
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const mix = (x, y, f) => x + (y - x) * f;
const tint = (xs, z) => xs.map((x) => x * z);
const colors = {
  path: rgb('afa99b'),
  marble: rgb('d3c6af'),
  shadow: rgb('ad9f82'),
  fresh: rgb('4e713b'),
  citrus: rgb('537941'),
  leafDark: rgb('385c38'),
  leafLight: rgb('69864b'),
  wood: rgb('61513b'),
  deepWater: rgb('748f8e'),
  fruit: rgb('c8874c'),
};
const tau = 2 * Math.PI;
const height = (x, z) => {
  const { spacing, center, values } = gradeGrid;
  const u = x / spacing + center,
    v = z / spacing + center,
    i = Math.floor(u),
    j = Math.floor(v);
  return mix(
    mix(values[j][i], values[j][i + 1], u - i),
    mix(values[j + 1][i], values[j + 1][i + 1], u - i),
    v - j,
  );
};
const lerp = (a, b, f) => a.map((x, i) => mix(x, b[i], f));

function pave(out, level) {
  for (const [a, b, c] of level < 2 ? paving.coarse : paving.fine) {
    const [x, z] = a;
    const color = tint(colors.path, 0.975 + 0.025 * Math.sin(x * 0.631 + z * 0.225));
    const loc = ([u, v]) => P(u, height(u, v) + 0.044, v);
    tri(out, 'paving', loc(a), loc(b), loc(c), color);
  }
}

const star = (radius, y, inside = 0.795) => {
  const phase = (fountain.orientation * Math.PI) / 180;
  return Array.from({ length: 16 }, (_, i) => {
    const a = (tau * i) / 16 + phase;
    const r = i % 2 ? inside * radius : radius;
    return P(r * Math.cos(a), y, r * Math.sin(a));
  });
};
function loft(out, slot, lo, hi, color, inner = false) {
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    const q = inner ? [lo[j], hi[j], hi[i], lo[i]] : [lo[i], hi[i], hi[j], lo[j]];
    quad4(out, slot, ...q, color);
  }
}
function basin(out, level) {
  const r = fountain.outerRadius;
  const low = star(r, -0.15),
    foot = star(r, 0.104),
    wall = star(r - 0.063, 0.565),
    rim = star(r, 0.667);
  loft(out, 'marble', low, foot, colors.shadow);
  const insideTop = star(r - 0.16, 0.667),
    innerFloor = star(r - 0.192, 0.286);
  if (level === 0) {
    loft(out, 'marble', foot, rim, colors.marble);
  } else {
    const cornice = star(r - 0.014, 0.593);
    loft(out, 'marble', foot, wall, colors.marble);
    loft(out, 'marble', wall, cornice, colors.shadow);
    loft(out, 'marble', cornice, rim, colors.marble);
  }
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    quad4(out, 'marble', rim[i], insideTop[i], insideTop[j], rim[j], colors.marble);
  }
  loft(out, 'marble', innerFloor, insideTop, tint(colors.marble, 0.84), true);
  for (let i = 0; i < innerFloor.length; i++)
    tri(out, 'water', P(0, 0.286, 0), innerFloor[(i + 1) % 16], innerFloor[i], colors.deepWater);
  if (level > 0) {
    beam(out, 'marble', P(0, 0.272, 0), P(0, 0.383, 0), 0.153, 0.16, colors.shadow);
    if (level > 1) {
      beam(
        out,
        'water',
        P(0, 0.383, 0),
        P(0.019, 0.544, 0.017),
        0.022,
        0.022,
        tint(colors.deepWater, 1.22),
      );
      for (let i = 0; i < 16; i += 2) {
        const j = (i + 1) % 16;
        const start = wall[i],
          end = wall[j];
        const mid = lerp(start, end, 0.5);
        const normal = [mid[0], 0, mid[2]];
        const l = Math.hypot(normal[0], normal[2]);
        const badge = (p, y) => [p[0] + (0.014 * normal[0]) / l, y, p[2] + (0.014 * normal[2]) / l];
        const A = badge(lerp(start, end, 0.34), 0.31),
          B = badge(mid, 0.427);
        const C = badge(lerp(start, end, 0.66), 0.31),
          D = badge(mid, 0.203);
        for (const [a, b] of [
          [A, B],
          [B, C],
          [C, D],
          [D, A],
        ])
          beam(out, 'marble', a, b, 0.024, 0.026, tint(colors.marble, 0.91));
      }
    }
  }
}

function hedge(out, ring, level, k) {
  const panel = (a, b, c, d, col) => quad4(out, 'leaf', a, d, c, b, col);
  const W = [0.21, 0.19, 0.187, 0.184][level];
  const target = [6.7, 3.2, 1.51, 0.88][level];
  const normals = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  });
  const miters = normals.map((a, i) => {
    const b = normals[(i + normals.length - 1) % normals.length];
    const f = Math.max(0.58, 1 + a[0] * b[0] + a[1] * b[1]);
    return [(a[0] + b[0]) / f, (a[1] + b[1]) / f];
  });
  for (let e = 0; e < ring.length; e++) {
    const a = ring[e],
      b = ring[(e + 1) % ring.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      N = Math.max(1, Math.ceil(L / target));
    const vertex = (q, n, w, h) => {
      const u = q[0] + n[0] * w,
        v = q[1] + n[1] * w;
      return P(u, height(u, v) + h, v);
    };
    for (let j = 0; j < N; j++) {
      const l = lerp(a, b, j / N),
        r = lerp(a, b, (j + 1) / N);
      const n = 0.48 + 0.053 * Math.sin(l[0] * 0.45 + l[1] * 0.76 + k);
      const m = 0.48 + 0.053 * Math.sin(r[0] * 0.45 + r[1] * 0.76 + k);
      const mul = 0.98 + 0.057 * Math.sin(k * 2.12 + j * 0.97 + e * 1.3);
      const nl = j === 0 ? miters[e] : normals[e],
        nr = j === N - 1 ? miters[(e + 1) % miters.length] : normals[e];
      const wsL = (w, h) => vertex(l, nl, w, h),
        wsR = (w, h) => vertex(r, nr, w, h);
      const L0 = wsL(-W, -0.044),
        L1 = wsR(-W, -0.044);
      const H0 = wsL(-W, n - 0.1),
        H1 = wsR(-W, m - 0.1);
      const TL = wsL(-W * 0.65, n),
        TR = wsR(-W * 0.65, m);
      const B0 = wsL(W, -0.044),
        B1 = wsR(W, -0.044);
      const J0 = wsL(W, n - 0.1),
        J1 = wsR(W, m - 0.1);
      const FL = wsL(W * 0.65, n),
        FR = wsR(W * 0.65, m);
      if (level < 1) {
        panel(L0, L1, TR, TL, tint(colors.leafDark, mul));
        panel(B1, B0, FL, FR, tint(colors.leafDark, mul));
      } else {
        panel(L0, L1, H1, H0, tint(colors.leafDark, mul));
        panel(B1, B0, J0, J1, tint(colors.leafDark, mul));
        panel(H0, H1, TR, TL, tint(colors.fresh, mul));
        panel(J1, J0, FL, FR, tint(colors.fresh, mul));
      }
      panel(TL, TR, FR, FL, tint(colors.fresh, mul + 0.02));
      if (level > 1 && (j + e + 2 * k) % 3 === 0 && L > 0.6) {
        const [u, v] = lerp(l, r, 0.46);
        const y = height(u, v) + (n + m) * 0.5 - 0.019;
        leaves(out, u, y, v, 0.115, 0.078, 0.094, k + j + e, 0, tint(colors.fresh, mul * 1.045));
      }
    }
  }
}
function leaves(out, cx, y, cz, rx, ry, rz, seed, level, color, slot = 'leaf') {
  const N = [5, 7, 9, 11][level],
    levels = [2, 3, 4, 5][level];
  const s = 0.3 * seed;
  const rows = [];
  const low = P(cx, y - ry, cz),
    high = P(cx, y + ry, cz);
  for (let j = 1; j < levels + 1; j++) {
    const b = Math.PI * (j / (levels + 1) - 0.5);
    rows.push(
      Array.from({ length: N }, (_, i) => {
        const a = (tau * i) / N + s;
        const k = 0.96 + 0.074 * Math.sin(i * 2.13 + j * 2.32 + seed);
        return P(
          cx + rx * k * Math.cos(a) * Math.cos(b),
          y + ry * Math.sin(b),
          cz + rz * k * Math.sin(a) * Math.cos(b),
        );
      }),
    );
  }
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    tri(out, slot, low, rows[0][i], rows[0][j], tint(color, 0.82));
    for (let n = 1; n < rows.length; n++)
      quad4(
        out,
        slot,
        rows[n - 1][i],
        rows[n][i],
        rows[n][j],
        rows[n - 1][j],
        tint(color, 0.86 + 0.085 * n + 0.06 * Math.sin(i * 1.7 + seed + n)),
      );
    const top = rows.at(-1);
    tri(out, slot, top[i], high, top[j], tint(color, 1.08));
  }
}
function citrus(out, tree, index, level) {
  const [u, v, h, w] = tree;
  const soil = height(u, v);
  const root = P(u, soil - 0.048, v);
  const crown = P(u + 0.105 * Math.sin(index), soil + h * 0.68, v + 0.08);
  beam(out, 'wood', root, crown, level ? 0.116 : 0.144, level ? 0.119 : 0.139, colors.wood);
  if (level === 0) {
    leaves(out, u, soil + h * 0.74, v, w, h * 0.255, w * 0.99, index, 0, colors.citrus);
    return;
  }
  const lobes = [0, 4, 7, 8][level];
  for (let j = 0; j < lobes; j++) {
    const a = (j * tau) / lobes + index * 0.72;
    const outer = j % 3 === 0 ? 0.48 : 0.59;
    const x = u + w * outer * Math.cos(a),
      z = v + w * outer * Math.sin(a);
    const y = soil + h * (0.714 + 0.041 * Math.sin(j * 2.15 + index));
    const H = h * (0.168 + 0.036 * Math.sin(j * 1.72 + index * 0.2));
    if (j % 2 === 0) {
      const fork = P(mix(u, x, 0.64), soil + h * 0.54, mix(v, z, 0.6));
      beam(out, 'wood', P(u, soil + h * 0.37, v), fork, 0.066, 0.069, colors.wood);
      beam(out, 'wood', fork, P(x, y - 0.015, z), 0.044, 0.05, colors.wood);
    }
    const c = j % 3 === 0 ? colors.leafLight : j % 3 === 1 ? colors.citrus : colors.fresh;
    leaves(out, x, y, z, w * 0.59, H, w * 0.556, index + 2 * j, level, c);
  }
  leaves(
    out,
    u + 0.03,
    soil + h * 0.83,
    v - 0.15,
    w * 0.58,
    h * 0.17,
    w * 0.61,
    index * 1.41,
    level,
    colors.citrus,
  );
  if (level > 1) {
    const n = level === 2 ? 9 : 16;
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n + index * 0.83;
      const D = w * (0.77 + 0.14 * Math.sin(j * 2.19 + index));
      const y = soil + h * (0.73 + 0.08 * Math.sin(j * 2.37 + index * 0.89));
      leaves(
        out,
        u + D * Math.cos(a),
        y,
        v + D * Math.sin(a),
        w * 0.23,
        h * 0.07,
        w * 0.21,
        j + index * 3.3,
        0,
        tint(colors.citrus, 0.95 + 0.14 * Math.sin(j + index)),
      );
    }
  }
  if (level > 2 && index % 2 === 1) {
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3 + index * 0.82;
      const y = soil + h * (0.61 + 0.033 * j);
      leaves(
        out,
        u + w * 0.951 * Math.cos(a),
        y,
        v + w * 0.967 * Math.sin(a),
        0.043,
        0.043,
        0.043,
        index + j,
        0,
        colors.fruit,
      );
    }
  }
}
function model(out, level) {
  pave(out, level);
  basin(out, level);
  for (const [k, r] of bedRings.entries()) hedge(out, r, level, k);
  for (const [k, t] of trees.entries()) citrus(out, t, k, level);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
