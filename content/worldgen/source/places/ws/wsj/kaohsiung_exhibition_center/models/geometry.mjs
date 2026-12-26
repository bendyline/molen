/**
 * Kaohsiung Exhibition Center: two long wave vaults side by side, the north one higher, clad in
 * white, grey and dark glass triangles, with glazed fronts set deep under an open steel edge.
 * The plan of the roof edge is the mapped outline (OpenStreetMap relation 6464911). The cross
 * section, the edge overhang and the columns come from cameras solved on two open photographs, the
 * swelling of the vaults and the panel size from a third (see reference-rights/open-review.md).
 * +X points to the city front, +Z to the south side; y = 0 is the plaza.
 */
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_painted', metallic: 0.12, roughness: 0.6 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.1, roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.32 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
};

const white = rgb('e9ebea');
const pale = rgb('c6cacc');
const grey = rgb('8f959a');
const pane = rgb('27323f');
const recess = rgb('3d4346');
const soffit = rgb('757c80');
const truss = rgb('d9dbd8');
const rim = rgb('e4e2da');
const glass = rgb('4f8f96');
const glassLow = rgb('44808a');
const mullion = rgb('9fb3b4');
const door = rgb('2c4248');
const granite = rgb('8d8b85');

/** Roof edge in plan, from the mapped outline: x of the city end and of the harbor end by z. */
const CITY = [
  [-75.36, 83.17],
  [-59.25, 87.44],
  [-24.71, 99.26],
  [-1.97, 104.12],
  [17.6, 106.59],
  [44.83, 103.45],
  [54.87, 98.75],
  [64.28, 93.1],
];
const HARBOR = [
  [-75.52, -92.66],
  [-50.95, -99.25],
  [-34.05, -105.19],
  [-18.13, -112.25],
  [-6.78, -116.53],
  [1.93, -117.54],
  [12.81, -118.16],
  [46.09, -114.08],
  [56.54, -109.28],
  [64.76, -102.52],
];
const along = (table, z) => {
  if (z <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++)
    if (z <= table[i][0]) {
      const [a, b] = [table[i - 1], table[i]];
      return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]);
    }
  return table.at(-1)[1];
};

/** Cross section [z, y] from the south foot over both crests to the north foot. */
const SECTION = [
  [57.5, 0],
  [60.6, 4.2],
  [63, 8.5],
  [64.5, 14],
  [62.6, 18.8],
  [56.5, 22.6],
  [48, 25],
  [38, 25.9],
  [28, 25.2],
  [18, 22.7],
  [9, 19.7],
  [1.5, 18.3],
  [-6, 19.7],
  [-14, 24.2],
  [-23, 28.7],
  [-33, 32.1],
  [-44.5, 33.3],
  [-55, 32.4],
  [-64, 29.5],
  [-71.3, 25.3],
  [-75.2, 18.8],
  [-75, 11],
  [-72.6, 4.2],
  [-70, 0],
];
const lengths = SECTION.reduce((l, p, i) => {
  l.push(i ? l[i - 1] + Math.hypot(p[0] - SECTION[i - 1][0], p[1] - SECTION[i - 1][1]) : 0);
  return l;
}, []);
const TOTAL = lengths.at(-1);
/** Smooth point of the section at arc length s (Catmull-Rom through the table). */
function section(s) {
  const v = Math.max(0, Math.min(TOTAL, s));
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < v) i++;
  const t = (v - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
  const p = [i - 2, i - 1, i, i + 1].map((k) => SECTION[Math.max(0, Math.min(SECTION.length - 1, k))]);
  return [0, 1].map(
    (k) =>
      0.5 *
      (2 * p[1][k] +
        (p[2][k] - p[0][k]) * t +
        (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t +
        (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t),
  );
}

/** Four swellings along each vault, one every 57 m, fading out at both ends. */
const wave = (x) => Math.cos((2 * Math.PI * x) / 57) * Math.max(0, 1 - Math.pow(Math.abs(x + 6) / 104, 6));

/** The edge leans out over the plaza: by 8 m at the south corner of the city end, elsewhere less. */
function endAt(s, side) {
  const [z, y] = section(s);
  const low = 1 - Math.min(1, y / 15);
  const south = s < TOTAL / 2;
  if (side > 0) return along(CITY, z) - (south ? 8 : 1.5) * low;
  return along(HARBOR, z) + (south ? 4 : 2) * low;
}

/** Point of the shell: u 0..1 from the harbor to the city end, s along the section, `inside` m in. */
function shell(u, s, inside = 0) {
  const x = endAt(s, -1) + (endAt(s, 1) - endAt(s, -1)) * u;
  const [z, y] = section(s);
  const [a, b] = [section(s - 0.6), section(s + 0.6)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  // Outward normal of the section, which runs from south to north over the top.
  const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  const swell = 1.7 * wave(x) * Math.min(1, y / 9) - inside;
  return [x, Math.max(0, y + n[1] * swell), z + n[0] * swell];
}

const hash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Slow noise over the shell, for the drifts of grey among the white panels. */
function drift(x, s) {
  const [a, b] = [x / 11 + 40, s / 8];
  const [i, j] = [Math.floor(a), Math.floor(b)];
  const [f, g] = [a - i, b - j].map((t) => t * t * (3 - 2 * t));
  const mix = (p, q, t) => p + (q - p) * t;
  return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g);
}

/**
 * Color of the panel at x and arc length s. Dark panes sit in the triangles that point down, on
 * diagonals that arch round the foot of each swelling; grey drifts gather low down and in the
 * valley between the vaults.
 */
function panel(x, s, down, k) {
  const side = Math.min(s, TOTAL - s);
  if (side < 4.3 && Math.abs(x + 4) < 84) return ['shell', recess];
  const noise = drift(x, s);
  if (down && side > 7.5 && side < 46) {
    // Rings two panels wide round the foot of each swelling; the rings of neighbors cross.
    const arch = [-57, 0, 57].some((c) => {
      const ring = Math.hypot(x - c, (side - 2) * 1.15);
      return (ring > 11 && ring < 19) || (ring > 27 && ring < 36) || (ring > 43 && ring < 49);
    });
    if (k % 2 === 0 && hash(k, Math.round(s)) < (arch ? 0.96 : 0.45)) return ['glass', pane];
  }
  const valley = Math.abs(s - VALLEY) < 14 ? 0.2 : 0;
  const foot = side < 8 ? 0.55 : side < 11.5 ? 0.35 : side < 18 ? 0.1 : 0;
  const v = 0.7 * noise + 0.3 * hash(k * 1.7 + (down ? 9 : 0), Math.round(s * 2)) + valley + foot;
  if (v > 0.8) return ['shell', grey];
  if (v > 0.62) return ['shell', pale];
  return ['shell', white];
}
const VALLEY = lengths[11];
const mean = (list) => list[0].map((_, i) => list.reduce((t, c) => t + c[i], 0) / list.length);

/** Rows of panels over the section; edge, underside and glass of a level use the same stations. */
const ROWS = [14, 26, 56, 56];
/** Point of the far levels, whose section is a chain of straight chords between those stations. */
function chord(u, s, inside, rows) {
  const v = Math.min(rows - 1e-6, Math.max(0, (s / TOTAL) * rows));
  const i = Math.floor(v);
  const [a, b] = [shell(u, (TOTAL * i) / rows, inside), shell(u, (TOTAL * (i + 1)) / rows, inside)];
  return a.map((q, k) => q + (b[k] - q) * (v - i));
}

/** Triangle grid over the shell: 55 panels long and 56 rows round, as counted in the photographs. */
function skin(out, tier) {
  const rows = ROWS[tier];
  const columns = [13, 24, 55, 55][tier];
  const at = (r, c) => {
    const s = (TOTAL * r) / rows;
    const u = Math.max(0, Math.min(1, (c + (r % 2 ? 0.5 : 0)) / columns));
    return { p: shell(u, s), u, s };
  };
  const put = (a, b, c, down, k) => {
    const [x, s] = [(a.p[0] + b.p[0] + c.p[0]) / 3, (a.s + b.s + c.s) / 3];
    if (tier >= 2) {
      const [slot, color] = panel(x, s, down, k);
      tri(out, slot, a.p, b.p, c.p, color);
      return;
    }
    // A coarse panel carries the mean color of the fine ones it stands for.
    const samples = [];
    const [w, h] = [220 / columns, TOTAL / rows];
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++)
        for (const d of [true, false])
          samples.push(
            panel(x + w * (i / 6 - 0.42), s + h * (j / 4 - 0.38), d, i + Math.round(s) + j)[1],
          );
    tri(out, 'shell', a.p, b.p, c.p, mean(samples));
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c <= columns; c++) {
      const odd = r % 2 === 1;
      // Row r and row r + 1 are shifted against each other by half a panel.
      const [a0, a1] = [at(r, c), at(r, c + 1)];
      const [b0, b1] = [at(r + 1, c), at(r + 1, c + 1)];
      if (odd) {
        // lower row shifted: a0 a1 stand half a panel to the right of b0 b1
        if (a1.u > a0.u) put(a0, a1, b1, false, c);
        if (b1.u > b0.u) put(b1, b0, a0, true, c);
      } else {
        if (a1.u > a0.u) put(a0, a1, b0, false, c);
        if (b1.u > b0.u) put(b1, b0, a1, true, c);
      }
      if (c === 0) {
        // Half panels that square off the harbor end.
        const left = odd ? { ...at(r, 0), p: shell(0, (TOTAL * r) / rows), u: 0 } : a0;
        const top = odd ? b0 : { p: shell(0, (TOTAL * (r + 1)) / rows), u: 0, s: b0.s };
        if (odd) put(left, a0, b0, false, 1);
        else put(top, a0, b0, true, 1);
      }
    }
}

const TOPS = 260;
/** Lower and upper height of the shell, `inside` metres in, over the plan line z at the end `u`. */
function clear(z, u, inside, tier = 3) {
  let top = 0;
  let low = 0;
  let previous;
  for (let i = 0; i <= TOPS; i++) {
    const s = (TOTAL * i) / TOPS;
    const p = tier < 2 ? chord(u, s, inside, ROWS[tier]) : shell(u, s, inside);
    if (previous) {
      const [a, b] = [previous, p];
      if ((a[2] - z) * (b[2] - z) <= 0 && a[2] !== b[2]) {
        const y = a[1] + ((b[1] - a[1]) * (z - a[2])) / (b[2] - a[2]);
        if (b[2] < a[2]) top = Math.max(top, y);
        else low = Math.max(low, y);
      }
    }
    previous = p;
  }
  return [low, top];
}

/** Share of the hall length that hangs open as a roof edge, and its thickness at the share k of it. */
const DEPTH = 0.17;
const drop = (k) => 0.95 + 2 * Math.min(1, Math.max(0, k) * 1.6);

/** The glazed fronts: one plane under each end, stepped back at the public way between the halls. */
function front(out, side, tier) {
  const plane = side > 0 ? 83 : -90;
  const back = side > 0 ? 73 : -80;
  const [n0, n1] = side > 0 ? [-15, 10] : [-13, 9];
  const X = (z) => {
    const edge = side > 0 ? along(CITY, z) - 3.5 : along(HARBOR, z) + 3.5;
    return side > 0 ? Math.min(plane, edge) : Math.max(plane, edge);
  };
  /** Lower and upper end of the wall at z; the wall runs `into` metres into the roof edge. */
  const reach = (x, z, into) => {
    const [a, b] = [along(HARBOR, z), along(CITY, z)];
    const u = (x - a) / (b - a);
    return clear(z, u, drop((side > 0 ? 1 - u : u) / DEPTH) - into, tier);
  };
  const step = [16, 8, 3.5, 3.5][tier];
  // Closer stations where the flanks curve in to the ground.
  const near = tier === 0 ? [0, 3] : tier === 1 ? [0, 1.5, 4] : [0, 0.35, 0.9, 1.8, 3.2];
  const sunk = [1.3, 0.85, 0.45, 0.45][tier];
  /** Last z, from the middle outward, at which the section of this level still stands over the wall. */
  const limit = (inner, outer) => {
    if (tier > 1) return outer;
    let [a, b] = [inner, outer];
    for (let i = 0; i < 30; i++) {
      const z = (a + b) / 2;
      if (reach(X(z), z, sunk)[1] > 0.3) a = z;
      else b = z;
    }
    return a;
  };
  const [north, south] = [limit(-50, -73.6), limit(40, 62.7)];
  const zs = near.map((d) => north + d);
  const span = (a, b) => {
    const n = Math.max(1, Math.round((b - a) / step));
    for (let i = 0; i < n; i++) zs.push(a + ((b - a) * i) / n);
  };
  const [zMin, zMax] = [north + near.at(-1) + step / 2, south - near.at(-1) - step / 2];
  span(zMin, n0);
  span(n0, n1);
  span(n1, zMax);
  zs.push(zMax, ...near.map((d) => south - d).reverse());
  const quadAt = (slot, z0, z1, x0, x1, l, h, color, d = 0) => {
    const e = side * d;
    const p = [
      [x0 + e, l[0], z0],
      [x1 + e, l[1], z1],
      [x1 + e, h[1], z1],
      [x0 + e, h[0], z0],
    ];
    const o = side > 0 ? [p[1], p[0], p[3], p[2]] : p;
    // A side without height leaves a triangle.
    if (o[3][1] - o[0][1] > 0.005) tri(out, slot, o[0], o[2], o[3], color);
    if (o[2][1] - o[1][1] > 0.005) tri(out, slot, o[0], o[1], o[2], color);
  };
  for (let i = 1; i < zs.length; i++) {
    const [a, b] = [zs[i - 1], zs[i]];
    const middle = a >= n0 - 0.01 && b <= n1 + 0.01;
    const [xa, xb] = middle ? [back, back] : [X(a), X(b)];
    const [ca, cb] = [reach(xa, a, sunk), reach(xb, b, sunk)];
    const l = [ca[0], cb[0]];
    const h = [Math.max(ca[1], l[0] + 0.02), Math.max(cb[1], l[1] + 0.02)];
    if (tier < 2) {
      quadAt('glass', a, b, xa, xb, l, h, mean([glass, glass, glass, glassLow, mullion]));
    } else {
      const lower = [0, 1].map((k) => Math.max(l[k], Math.min(4.2, h[k])));
      if (lower[0] > l[0] + 0.05 || lower[1] > l[1] + 0.05)
        quadAt('glass', a, b, xa, xb, l, lower, i % 3 ? glassLow : door);
      if (h[0] > lower[0] + 0.05 || h[1] > lower[1] + 0.05)
        quadAt('glass', a, b, xa, xb, lower, h, glass);
      // Mullions and transoms, 5 and 9 cm in front of the panes.
      if (h[0] - l[0] > 3 && b - a > 2)
        quadAt('steel', a - 0.06, a + 0.06, xa, xa, [l[0], l[0]], [h[0], h[0]], mullion, 0.05);
      const rise = tier === 3 ? 2.1 : 4.2;
      for (let y = 4.2; y < 34; y += rise) {
        if (y < Math.max(...l) || y > Math.min(...h)) continue;
        const w = y < 4.3 ? 0.16 : 0.06;
        quadAt('steel', a, b, xa, xb, [y - w, y - w], [y + w, y + w], mullion, 0.09);
      }
    }
    // Light band that frames the glass under the roof steel.
    if (tier === 0 || middle) continue;
    const band = [0, 1].map((k) => Math.max(l[k], h[k] - 2.3));
    quadAt('steel', a, b, xa, xb, band, h, rim, 0.14);
  }
  // Return walls of the recess.
  for (const [z, face] of [
    [n0, 1],
    [n1, -1],
  ]) {
    const x = [back, plane];
    const h = x.map((v) => reach(v, z, sunk)[1]);
    const p = [
      [x[0], 0, z],
      [x[1], 0, z],
      [x[1], h[1], z],
      [x[0], h[0], z],
    ];
    if (face * side > 0) quad4(out, 'glass', p[0], p[1], p[2], p[3], glassLow);
    else quad4(out, 'glass', p[1], p[0], p[3], p[2], glassLow);
  }
}

/** Underside of the overhang from the rim to behind the glass, with its steel lattice. */
function canopy(out, side, tier) {
  const n = [ROWS[0], ROWS[1], 46, 46][tier];
  const row = (i, k, inside) => {
    const p = shell(side > 0 ? 1 - DEPTH * k : DEPTH * k, (TOTAL * i) / n, inside);
    return i === 0 || i === n ? [p[0], 0, p[2]] : p;
  };
  const parts = tier === 0 ? 1 : 2;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < parts; j++) {
      const [k0, k1] = [j / parts, (j + 1) / parts];
      const p = [row(i, k0, drop(k0)), row(i, k1, drop(k1)), row(i + 1, k1, drop(k1)), row(i + 1, k0, drop(k0))];
      // Two flat halves, since the surface bends both ways.
      const color = tier === 0 ? mean([soffit, soffit, truss]) : soffit;
      if (side > 0) {
        tri(out, 'steel', p[0], p[1], p[2], color);
        tri(out, 'steel', p[0], p[2], p[3], color);
      } else {
        tri(out, 'steel', p[0], p[2], p[1], color);
        tri(out, 'steel', p[0], p[3], p[2], color);
      }
    }
  // Closing face between the skin and the underside, then the round white rim.
  const m = [ROWS[0], ROWS[1], 72, 96][tier];
  for (let i = 0; i < m; i++) {
    const [s0, s1] = [(TOTAL * i) / m, (TOTAL * (i + 1)) / m];
    const u = side > 0 ? 1 : 0;
    const [a, b, c, d] = [shell(u, s0, -0.1), shell(u, s1, -0.1), shell(u, s1, 1.05), shell(u, s0, 1.05)];
    // Without its flanks, in the far level, the rim lies on the edge itself.
    const off = (p) => [p[0] + (tier ? side * 0.35 : 0), p[1], p[2]];
    const back = (p) => [p[0] - side * 1.1, p[1], p[2]];
    const f = [a, b, c, d].map(off);
    const g = [a, b, c, d].map(back);
    const put = (p, q, r, t) => {
      if (side > 0) {
        tri(out, 'steel', p, q, r, rim);
        tri(out, 'steel', p, r, t, rim);
      } else {
        tri(out, 'steel', p, r, q, rim);
        tri(out, 'steel', p, t, r, rim);
      }
    };
    put(f[0], f[3], f[2], f[1]);
    if (tier >= 1) {
      put(g[0], f[0], f[1], g[1]);
      put(f[3], g[3], g[2], f[2]);
    }
  }
  if (tier < 2) return;
  const cells = tier === 3 ? 40 : 28;
  for (let i = 1; i < cells; i++) {
    const s0 = (TOTAL * i) / cells;
    const s1 = (TOTAL * (i + 1)) / cells;
    const P = (s, k) => shell(side > 0 ? 1 - DEPTH * k : DEPTH * k, s, drop(k) + 0.25);
    beam(out, 'steel', P(s0, 0.04), P(s0, 0.55), 0.34, 0.34, truss);
    if (i + 1 < cells) {
      beam(out, 'steel', P(s0, 0.04), P(s1, 0.3), 0.26, 0.26, truss);
      beam(out, 'steel', P(s1, 0.3), P(s0, 0.55), 0.26, 0.26, truss);
      if (tier === 3) beam(out, 'steel', P(s0, 0.3), P(s1, 0.3), 0.26, 0.26, truss);
    }
  }
}

/** Two round white columns at each end carry the edge at the valley, with branching struts. */
function columns(out, tier) {
  if (tier === 0) return;
  const spots = [
    [95, 1, 1],
    [95, -15, 1],
    [-107, 9, -1],
    [-107, -12, -1],
  ];
  for (const [x, z, side] of spots) {
    const [, roof] = clear(z, side > 0 ? 0.95 : 0.05, 3.3);
    // The far levels have no struts, so their columns reach the roof.
    const head = tier < 2 || z < -5 ? roof - 1 : roof - 4.5;
    lathe(
      out,
      'steel',
      [x, z],
      [
        [-0.5, 0.95, 0.95],
        [head, 0.95, 0.95],
      ],
      [0, 6, 10, 16][tier],
      rim,
    );
    if (tier < 2) continue;
    for (const [dx, dz] of [
      [6, 7],
      [6, -7],
      [-7, 7],
      [-7, -7],
    ]) {
      const [, y] = clear(z + dz, side > 0 ? 0.95 : 0.05, 3);
      beam(out, 'steel', [x, head - (z < -5 ? 4 : 1), z], [x + dx * 0.8, y, z + dz], 0.42, 0.42, truss);
    }
  }
}

/** Plinth under the flanks and the glass, deep enough for uneven ground. */
function plinth(out) {
  const S = 57.4;
  const N = -69.9;
  const box = [
    [-92, S],
    [83.2, S],
    [81, N],
    [-88, N],
  ];
  for (const [i, a] of box.entries()) {
    const b = box[(i + 1) % box.length];
    quad4(out, 'base', [a[0], -9.5, a[1]], [b[0], -9.5, b[1]], [b[0], 0.1, b[1]], [a[0], 0.1, a[1]], granite);
  }
  quad4(out, 'base', ...box.map(([x, z]) => [x, 0.1, z]), granite);
}

function build(out, tier) {
  skin(out, tier);
  for (const side of [1, -1]) {
    canopy(out, side, tier);
    front(out, side, tier);
  }
  columns(out, tier);
  plinth(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
