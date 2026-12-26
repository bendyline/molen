/** Palacio de Bellas Artes: a two-storey Doric palace with a flat cornice, stepped corner attics and a low dome. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  facade,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  trim: { graph: 'stone_marble', slot: 'trim', roughness: 0.78, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  dome: { graph: 'metal_painted', slot: 'roof', roughness: 0.66, metallic: 0.1 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  windows: {
    localRef: 'palette:#ffffff',
    name: 'recessed palace glazing',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.14,
  },
};
const ivory = [0.79, 0.74, 0.63],
  pale = [0.87, 0.83, 0.72],
  limestone = [0.64, 0.58, 0.47],
  frieze = [0.6, 0.545, 0.44],
  relief = [0.5, 0.45, 0.36],
  roofing = [0.6, 0.59, 0.55],
  silver = [0.74, 0.76, 0.74],
  dark = [0.13, 0.16, 0.165];

function section(out, side) {
  const rotate = ([x, y, z]) =>
    side === 0 ? [x, y, z] : side === 1 ? [z, y, -x] : side === 2 ? [-x, y, -z] : [-z, y, x];
  return {
    addQuad: (slot, ref, points, n, uv, color) =>
      out.addQuad(slot, ref, points.map(rotate), rotate(n), uv, color),
    addTriangle: (slot, ref, points, n, uv, color) =>
      out.addTriangle(slot, ref, points.map(rotate), rotate(n), uv, color),
    addConvexPolygon: (slot, ref, points, n, uv, color) =>
      out.addConvexPolygon(slot, ref, points.map(rotate), rotate(n), uv, color),
  };
}

// Mapped building outline in the aligned geographic frame; the cornice follows it.
export const palaceOutline = [
  [-45.1854, 19.5271],
  [-58.9926, 19.3753],
  [-59.0268, -19.7628],
  [-44.8406, -19.7404],
  [-44.7019, -18.0948],
  [-21.3956, -18.0127],
  [-21.5344, -19.6583],
  [21.4033, -19.7205],
  [21.4172, -17.8207],
  [45.611, -17.6185],
  [45.7265, -19.1392],
  [59.0252, -19.237],
  [58.9347, 20.1553],
  [45.7608, 19.9988],
  [45.7421, 17.4657],
  [21.4236, 17.5177],
  [21.3128, 19.6718],
  [-21.8791, 19.6092],
  [-21.8931, 17.7094],
  [-45.1994, 17.6273],
];
// Heights: terrace, column tops, frieze and cornice. The order is 0.71 of the height to the cornice.
const foot = -4.65,
  deck = 1.9,
  capital = 9.7,
  friezeLow = 10.95,
  friezeHigh = 12.2,
  corniceTop = 13;
export const entrances = [
  { side: 0, back: 19.45, front: 23.2, half: 16.4, low: 0.3, mid: -0.5, high: -1.2, landing: deck },
  { side: 1, back: 58.82, front: 63.2, half: 13, low: -2.6, mid: -1.7, high: -0.6, landing: deck },
  { side: 2, back: 19.45, front: 22.1, half: 16.4, low: 0.1, mid: 0.7, high: 1.4, landing: deck },
  { side: 3, back: 58.8, front: 61.4, half: 13, low: 2.9, mid: 2.2, high: 1.1, landing: 3.05 },
];

/** Outline moved inward by d, corner by corner. */
function inset(d) {
  const ring = palaceOutline.toReversed();
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);
  const points = area < 0 ? ring : ring.toReversed();
  const edges = points.map((a, i) => {
    const b = points[(i + 1) % points.length],
      n = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dir = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
    return { p: [a[0] + dir[1] * d, a[1] - dir[0] * d], dir };
  });
  return edges.map((e, i) => {
    const f = edges[(i + edges.length - 1) % edges.length];
    const cross = f.dir[0] * e.dir[1] - f.dir[1] * e.dir[0];
    const t = ((e.p[0] - f.p[0]) * e.dir[1] - (e.p[1] - f.p[1]) * e.dir[0]) / cross;
    return [f.p[0] + f.dir[0] * t, f.p[1] + f.dir[1] * t];
  });
}

function cap(out, slot, ring, y, color, facingUp = true) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((n) => ring[n]);
    const up = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    const points = (up === facingUp ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]);
    tri(out, slot, ...points, color);
  }
}

function stairs(out, detail, entry) {
  const { side, back, front, half, low, mid, high, landing } = entry;
  const shaped = section(out, side);
  const rows = detail > 1 ? 13 : detail ? 7 : 1;
  const height = (toe, index) => toe + ((landing - toe) * index) / rows;
  const toes = detail
    ? [
        [-half, low],
        [0, mid],
        [half, high],
      ]
    : [
        [-half, low],
        [half, high],
      ];
  const strip = (a, b, c, d) => quad4(shaped, 'base', a, b, c, d, limestone);
  for (let i = 0; i < rows; i++) {
    const z0 = front - ((front - back) * i) / rows,
      z1 = front - ((front - back) * (i + 1)) / rows;
    for (let j = 1; j < toes.length; j++) {
      const [x0, toe0] = toes[j - 1],
        [x1, toe1] = toes[j];
      const c = [x1, height(toe1, i), z1],
        d = [x0, height(toe0, i), z1];
      strip([x0, height(toe0, i), z0], [x1, height(toe1, i), z0], c, d);
      strip(d, c, [x1, height(toe1, i + 1), z1], [x0, height(toe0, i + 1), z1]);
    }
    const [l, r] = [height(low, i), height(high, i)];
    strip([-half, l, z0], [-half, l, z1], [-half, foot, z1], [-half, foot, z0]);
    strip([half, r, z1], [half, r, z0], [half, foot, z0], [half, foot, z1]);
  }
  for (let j = 1; j < toes.length; j++) {
    const [x0, y0] = toes[j - 1],
      [x1, y1] = toes[j];
    strip([x0, foot, front], [x1, foot, front], [x1, y1, front], [x0, y0, front]);
  }
  if (landing > deck)
    box(shaped, 'base', [-half, deck, back - 5], [half, landing, back - 0.02], limestone);
}

/** One wall run: engaged columns, and between them two storeys of windows. */
function order(out, detail, { from, to, columns, recess }) {
  const f = facade(from, [to[0] - from[0], to[1] - from[1]]);
  const depth = 3.8;
  const flat = (u0, u1, y0, y1, d, slot, color) =>
    quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
  const bay = (a, b, d, door) => {
    const m = (a + b) / 2;
    const lights = [
      door ? [deck + 0.05, deck + 3, 0.62] : [deck + 0.85, deck + 2.7, 0.55],
      [deck + 4.95, deck + 6.75, 0.55],
    ];
    for (const [y0, y1, half] of lights) {
      if (detail > 1) flat(m - half - 0.17, m + half + 0.17, y0 - 0.17, y1 + 0.17, d + 0.04, 'trim', pale);
      flat(m - half, m + half, y0, y1, d + (detail > 1 ? 0.08 : 0.05), 'windows', dark);
      if (detail > 1)
        for (const y of [y0 + (y1 - y0) * 0.5])
          flat(m - half, m + half, y - 0.035, y + 0.035, d + 0.12, 'trim', frieze);
    }
  };
  const [first, last] = recess ?? [Infinity, -Infinity];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const wall = (u0, u1, d) => flat(u0, u1, deck, capital, d, 'wall', ivory);
  if (recess) {
    const [a, b] = [columns[first] + 0.3, columns[last] - 0.3];
    wall(0, a, 0);
    wall(b, length, 0);
    wall(a, b, -depth);
    quad4(out, 'wall', f.P(a, deck, 0), f.P(a, deck, -depth), f.P(a, capital, -depth), f.P(a, capital, 0), ivory);
    quad4(out, 'wall', f.P(b, deck, -depth), f.P(b, deck, 0), f.P(b, capital, 0), f.P(b, capital, -depth), ivory);
  } else wall(0, length, 0);
  columns.forEach((u, i) => {
    if (i + 1 < columns.length) {
      const inside = i >= first && i < last;
      if (detail || inside || i % 2 === 0) bay(u, columns[i + 1], inside ? -depth : 0, inside);
    }
    const c = 0.28;
    if (!detail) {
      flat(u - 0.55, u + 0.55, deck, capital, c + 0.5, 'trim', pale);
      return;
    }
    const [x, , z] = f.P(u, 0, c);
    if (detail === 1) {
      const ring = [
        [-0.5, c + 0.5],
        [0.5, c + 0.5],
        [0.5, c - 0.5],
        [-0.5, c - 0.5],
      ];
      const free = i > first && i < last;
      ring.forEach(([a, d], k) => {
        const [b, e] = ring[(k + 1) % 4];
        if (k === 2 && !free) return;
        quad4(out, 'trim', f.P(u + a, deck, d), f.P(u + b, deck, e), f.P(u + b, capital, e), f.P(u + a, capital, d), pale);
      });
      return;
    }
    profile(
      out,
      [
        [deck, 0.56, 0.56, 'trim', pale],
        [deck + 3, 0.54, 0.54, 'trim', pale],
        [capital - 0.62, 0.44, 0.44, 'trim', pale],
        [capital - 0.27, 0.66, 0.66, 'trim', pale],
      ],
      12,
      [x, z],
    );
    const [p, q] = [f.P(u - 0.72, 0, c + 0.72), f.P(u + 0.72, 0, c - 0.72)];
    box(
      out,
      'trim',
      [Math.min(p[0], q[0]), capital - 0.28, Math.min(p[2], q[2])],
      [Math.max(p[0], q[0]), capital + 0.02, Math.max(p[2], q[2])],
      pale,
    );
  });
}

/** Column positions of each side of the plan, spaced evenly like the mapped columns. */
function runs() {
  const body = inset(1.25);
  const even = (n, length, margin = 0.05) =>
    Array.from({ length: n }, (_, i) => margin + ((length - 2 * margin) * i) / (n - 1));
  return body.map((from, i) => {
    const to = body[(i + 1) % body.length],
      length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    let columns = [],
      recess;
    if (length > 38.5) {
      columns = even(12, length);
      recess = [3, 8];
    } else if (length > 30) {
      columns = even(10, length);
      recess = [3, 6];
    } else if (length > 18) columns = even(6, length, 1.9);
    else if (length > 8) columns = even(4, length);
    return { from, to, columns, recess };
  });
}

function bands(out, detail) {
  const ring = inset(0.35);
  const face = facadeEdges(ring);
  extrude(out, 'wall', ring, capital, friezeHigh, ivory, { top: false });
  cap(out, 'wall', ring, capital, ivory, false);
  for (const { P, length } of face) {
    if (length < 3) continue;
    const plate = (u0, u1, y0, y1, d, slot, color) =>
      quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);
    plate(0, length, friezeLow, friezeHigh, 0.04, 'wall', detail > 1 ? frieze : relief);
    if (!detail) continue;
    plate(-0.06, length + 0.06, friezeLow - 0.16, friezeLow + 0.02, 0.1, 'trim', pale);
    if (detail < 2) continue;
    const n = Math.max(2, Math.round(length / 1.87));
    for (let i = 0; i <= n; i++) {
      const u = 0.38 + ((length - 0.76) * i) / n;
      for (const k of [-0.24, 0, 0.24])
        plate(u + k - 0.085, u + k + 0.085, friezeLow + 0.04, friezeHigh, 0.13, 'trim', pale);
      if (i < n) {
        const w = (length - 0.76) / n;
        plate(u + 0.45, u + w - 0.45, friezeLow + 0.14, friezeHigh - 0.12, 0.085, 'wall', relief);
      }
    }
  }
}
function facadeEdges(ring) {
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const f = facade(a, [b[0] - a[0], b[1] - a[1]]);
    return { P: f.P, length: Math.hypot(b[0] - a[0], b[1] - a[1]) };
  });
}

function attic(out, detail) {
  // Stepped square attics over the four outer corner blocks.
  for (const [cx, cz] of [
    [-51.1, 11.6],
    [-51.1, -11.9],
    [51.1, 11.9],
    [51.1, -11.4],
  ]) {
    box(out, 'wall', [cx - 5.6, corniceTop, cz - 5.6], [cx + 5.6, corniceTop + 1.15, cz + 5.6], pale);
    if (detail)
      box(out, 'trim', [cx - 5.85, corniceTop + 0.9, cz - 5.85], [cx + 5.85, corniceTop + 1.18, cz + 5.85], pale);
    box(out, 'wall', [cx - 3.2, corniceTop + 1.1, cz - 3.2], [cx + 3.2, corniceTop + 2.6, cz + 3.2], ivory);
    if (detail)
      box(out, 'trim', [cx - 3.45, corniceTop + 2.3, cz - 3.45], [cx + 3.45, corniceTop + 2.63, cz + 3.45], pale);
  }
  box(out, 'wall', [-18.6, corniceTop, -15.2], [18.3, corniceTop + 0.95, 15.2], pale);
  const sides = detail > 1 ? 40 : detail ? 24 : 10;
  const y = corniceTop + 0.9;
  profile(
    out,
    [
      [y, 12.4, 12.4, 'trim', pale],
      [y + 0.55, 12.4, 12.4, 'trim', pale],
      [y + 0.55, 11, 11, 'trim', pale],
      [y + 1.1, 10.7, 10.7, 'trim', pale],
    ],
    sides,
  );
  const radius = 8.9,
    rise = 6.1,
    rings = detail > 1 ? 9 : detail ? 6 : 3;
  profile(
    out,
    Array.from({ length: rings + 1 }, (_, i) => {
      const a = ((Math.PI / 2) * i) / rings;
      const r = Math.max(0.25, radius * Math.cos(a));
      return [y + 1.08 + rise * Math.sin(a), r, r, 'dome', silver];
    }),
    sides,
  );
  if (detail)
    box(out, 'trim', [-0.4, y + rise + 1, -0.4], [0.4, y + rise + 1.75, 0.4], pale);
}

function arts(out, detail) {
  extrude(out, 'base', inset(0), foot, deck, limestone, { top: false });
  cap(out, 'base', palaceOutline, deck, limestone);
  for (const run of runs()) order(out, detail, run);
  bands(out, detail);
  extrude(out, 'trim', inset(0), friezeHigh, corniceTop, pale, { top: false });
  cap(out, 'trim', palaceOutline, friezeHigh, pale, false);
  cap(out, 'roof', palaceOutline, corniceTop, roofing);
  attic(out, detail);
  for (const entry of entrances) stairs(out, detail, entry);
}

export const buildSkyline = (out) => arts(out, 0);
export const buildDistrict = (out) => arts(out, 1);
export const buildMaster = (out) => arts(out, 2);
