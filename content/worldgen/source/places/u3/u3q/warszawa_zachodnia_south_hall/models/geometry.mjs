/**
 * South entrance of Warszawa Zachodnia: a triangulated steel and glass vault that rises towards the
 * avenue and leans out over the doors, on low granite walls, and the clock tower in front of it.
 * Plan and heights come from the mapped building parts (site-controls.json); hood, glazed front and
 * grid were measured in an open photograph (reference-rights/open-review.md).
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  tower: { slot: 'wall', graph: 'metal_painted', roughness: 0.66, metallic: 0.2 },
  glass: {
    slot: 'window',
    localRef: 'palette:#cfe0df',
    name: 'clear roof glass',
    roughness: 0.22,
    metallic: 0.04,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.34],
    doubleSided: true,
  },
  front: {
    slot: 'window',
    localRef: 'palette:#7fa59c',
    name: 'green front glass',
    roughness: 0.2,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.68],
    doubleSided: true,
  },
  sign: { slot: 'trim', localRef: 'palette:#ffffff', name: 'letters and dial', roughness: 0.8 },
};
const cream = rgb('d9d5b4');
const creamDark = rgb('c3bf9d');
const bronze = rgb('85776a');
const bronzeDark = rgb('6f6257');
const frame = rgb('33383a');
const granite = rgb('a5a29a');
const paving = rgb('b5b1a7');
const well = rgb('4a4d4c');
const pane = rgb('e9efee');
const lunetteTone = rgb('8fb0a6');
const doorTone = rgb('5f7573');
const lift = rgb('8e9797');
const blue = rgb('1f3f9c');
const metal = rgb('565c5e');
const metalDark = rgb('43494b');
const dial = rgb('e8e8e2');
const ink = rgb('2a3034');

const { PI, abs, cos, hypot, max, min, sign, sin } = Math;
const FOOT = site.foot;
const Y0 = site.plinthTop;
const FLOOR = 0.12;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const unit = (v) => {
  const l = hypot(...v);
  return v.map((n) => n / l);
};
const shift = (p, n, d) => p.map((v, i) => v + n[i] * d);
const normal = ([a, b, c]) => cross(sub(b, a), sub(c, a));

/** A smooth curve through [z, value] pairs that never swings past them. */
const table = (rows) => {
  const slope = rows.slice(1).map(([y, v], i) => (v - rows[i][1]) / (y - rows[i][0]));
  const lean = rows.map((_, i) => {
    const [a, b] = [slope[i - 1], slope[i]];
    if (a === undefined || b === undefined) return a ?? b;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (y) => {
    if (y <= rows[0][0]) return rows[0][1];
    for (let i = 1; i < rows.length; i++) {
      const [[a, u], [b, v]] = [rows[i - 1], rows[i]];
      if (y > b) continue;
      const [w, t] = [b - a, (y - a) / (b - a)];
      const curve = u + (v - u) * t * t * (3 - 2 * t);
      return curve + w * t * (1 - t) * (lean[i - 1] * (1 - t) - lean[i] * t);
    }
    return rows.at(-1)[1];
  };
};

/** Four corners as a quad, or as triangles where they do not lie flat, facing along `way`. */
function patch(out, slot, corners, tone, way) {
  const ring = corners.filter((p, i) => hypot(...sub(p, corners.at(i - 1))) > 1e-3);
  if (ring.length < 3) return;
  const [a, b, c, d] = ring;
  const parts = (d
    ? [
        [a, b, c],
        [a, c, d],
      ]
    : [ring]
  ).filter((t) => hypot(...normal(t)) > 1e-4);
  const [m, n] = parts.map(normal);
  if (n && dot(m, n) > 0.99995 * hypot(...m) * hypot(...n)) {
    quad4(out, slot, ...(dot(m, way) < 0 ? [d, c, b, a] : ring), tone);
    return;
  }
  for (const t of parts)
    tri(out, slot, ...(dot(normal(t), way) < 0 ? [t[0], t[2], t[1]] : t), tone);
}

// ---- The vault: one arch at every z, wider and higher towards the avenue. ----
const crest = table(site.crest);
const halfWidth = table(site.halfWidth);
const middle = table(site.middle);
const roundness = table(site.roundness);
/** Point of the vault at an angle (0 = +X foot, PI = -X foot) and a place along the axis. */
function shell(angle, z) {
  const n = 2 / roundness(z);
  const [c, s] = [cos(angle), max(0, sin(angle))];
  const h = angle <= 0 || angle >= PI ? 0 : s ** n;
  const x = abs(c) < 1e-12 ? 0 : sign(c) * abs(c) ** n;
  return [middle(z) + halfWidth(z) * x, Y0 + (crest(z) - Y0) * h, z];
}
const share = (angle, z) => (angle <= 0 || angle >= PI ? 0 : sin(angle) ** (2 / roundness(z)));
/** Where the leaning hoods cut the vault, by height of the arch. */
const cut = ([foot, tip], angle) => {
  let z = foot;
  for (let i = 0; i < 6; i++) z = foot + (tip - foot) * share(angle, z);
  return z;
};
const outOf = (angle, z) => {
  const e = 0.004;
  const a = min(PI - e, max(e, angle));
  const u = sub(shell(a + e, z), shell(a - e, z));
  const v = sub(shell(a, z + 0.02), shell(a, z - 0.02));
  const n = unit(cross(v, u));
  return dot(n, [cos(a), sin(a), 0]) < 0 ? n.map((k) => -k) : n;
};
/** Angles that split the front arch into equal lengths, so that the grid keeps its scale. */
function angles(count) {
  const steps = 720;
  const walk = [0];
  for (let i = 1; i <= steps; i++) {
    const [a, b] = [i - 1, i].map((k) => shell((PI * k) / steps, 8));
    walk.push(walk[i - 1] + hypot(...sub(a, b)));
  }
  return Array.from({ length: count + 1 }, (_, k) => {
    if (k === 0) return 0;
    if (k === count) return PI;
    const s = (walk[steps] * k) / count;
    const i = walk.findIndex((w) => w >= s);
    return (PI * (i - 1 + (s - walk[i - 1]) / (walk[i] - walk[i - 1]))) / steps;
  });
}

function vault(out, tier) {
  const [across, along] = [
    [6, 4],
    [8, 8],
    [12, 14],
    [12, 16],
  ][tier];
  const rows = angles(across).map((angle, i) => {
    const [z0, z1] = [cut(site.hoods.rear, angle), cut(site.hoods.front, angle)];
    const places =
      i % 2 === 0
        ? Array.from({ length: along + 1 }, (_, j) => j / along)
        : [0, ...Array.from({ length: along }, (_, j) => (j + 0.5) / along), 1];
    return places.map((t) => {
      const z = z0 + (z1 - z0) * t;
      // Bars end a hand's breadth behind the cladding of the hoods.
      const end = min(z1 - 0.25, max(z0 + 0.25, z));
      return { p: shell(angle, z), bar: shell(angle, end), n: outOf(angle, z) };
    });
  });
  const bar = (a, b, w, depth) => {
    const s = unit(cross(sub(b.bar, a.bar), a.n));
    const at = (q, side, d) => shift(shift(q.bar, s, side * w), q.n, d);
    if (tier < 2) {
      patch(out, 'steel', [at(a, -1, 0.05), at(b, -1, 0.05), at(b, 1, 0.05), at(a, 1, 0.05)], cream, a.n);
      if (tier) patch(out, 'steel', [at(a, -1, -0.05), at(b, -1, -0.05), at(b, 1, -0.05), at(a, 1, -0.05)], creamDark, a.n.map((v) => -v));
      return;
    }
    const [hi, lo] = [-0.04, -depth];
    patch(out, 'steel', [at(a, -1, hi), at(b, -1, hi), at(b, 1, hi), at(a, 1, hi)], cream, a.n);
    patch(out, 'steel', [at(a, -1, lo), at(b, -1, lo), at(b, 1, lo), at(a, 1, lo)], cream, a.n.map((v) => -v));
    for (const k of [-1, 1])
      patch(out, 'steel', [at(a, k, hi), at(b, k, hi), at(b, k, lo), at(a, k, lo)], creamDark, s.map((v) => v * k));
  };
  const [w, depth] = tier < 2 ? [0.1, 0] : [0.065, 0.26];
  rows.forEach((row, i) => {
    if (i > 0 && i < rows.length - 1)
      for (let j = 1; j < row.length; j++) bar(row[j - 1], row[j], w, depth);
    const next = rows[i + 1];
    if (!next) return;
    let [a, b] = [0, 0];
    while (a < row.length - 1 || b < next.length - 1) {
      const stepA =
        b === next.length - 1 ||
        (a < row.length - 1 && row.length > next.length ? a <= b : a < b && a < row.length - 1);
      const [p, q] = [row[a], next[b]];
      const r = stepA ? row[++a] : next[++b];
      patch(out, 'glass', [p.p, q.p, r.p], pane, p.n);
      if (a < row.length - 1 || b < next.length - 1) bar(row[a], next[b], w, depth);
    }
  });
  if (tier === 3)
    for (const row of rows.slice(1, -1))
      for (const { p, n } of row.slice(1, -1)) {
        const c = shift(p, n, -0.3);
        const [u, v] = [unit(cross(n, [0, 0, 1])), [0, 0, 1]];
        const ring = Array.from({ length: 6 }, (_, k) => shift(shift(c, u, 0.17 * cos((PI * k) / 3)), v, 0.17 * sin((PI * k) / 3)));
        for (let k = 1; k < 5; k++) patch(out, 'steel', [ring[0], ring[k], ring[k + 1]], cream, n.map((m) => -m));
      }
  // Bronze cladding round both hoods, cream on the inside.
  for (const [ends, way] of [
    [site.hoods.front, 1],
    [site.hoods.rear, -1],
  ]) {
    const [high, low, wide] = [0.14, -0.36, 0.62];
    const points = angles(across).map((angle) => {
      const z = cut(ends, angle);
      const edge = { p: shell(angle, z), n: outOf(angle, z) };
      const back = { p: shell(angle, z - way * wide), n: outOf(angle, z - way * wide) };
      return [shift(edge.p, edge.n, high), shift(edge.p, edge.n, low), shift(back.p, back.n, high), shift(back.p, back.n, low), edge.n];
    });
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      patch(out, 'steel', [a[0], b[0], b[1], a[1]], bronzeDark, [0, 0, way]);
      patch(out, 'steel', [a[2], b[2], b[0], a[0]], bronze, a[4]);
      if (tier === 0) continue;
      patch(out, 'steel', [a[1], b[1], b[3], a[3]], cream, a[4].map((v) => -v));
      patch(out, 'steel', [a[3], b[3], b[2], a[2]], cream, [0, 0, -way]);
    }
  }
}

// ---- Glazed fronts: doors under a beam, a leaning lunette above them. ----
const strokes = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.22, 0.38, 0.78, 0.38],
  C: [0.08, 0.05, 0.08, 0.95, 0, 0.92, 1, 0.92, 0, 0.08, 1, 0.08],
  D: [0.08, 0, 0.08, 1, 0, 0.92, 0.75, 0.92, 0, 0.08, 0.75, 0.08, 0.72, 0.95, 0.94, 0.7, 0.92, 0.72, 0.92, 0.28, 0.94, 0.3, 0.72, 0.05],
  H: [0.08, 0, 0.08, 1, 0.92, 0, 0.92, 1, 0.08, 0.5, 0.92, 0.5],
  I: [0.5, 0, 0.5, 1],
  N: [0.08, 0, 0.08, 1, 0.08, 1, 0.92, 0, 0.92, 0, 0.92, 1],
  O: [0.08, 0, 0.08, 1, 0.92, 0, 0.92, 1, 0, 0.08, 1, 0.08, 0, 0.92, 1, 0.92],
  R: [0.08, 0, 0.08, 1, 0, 0.92, 0.85, 0.92, 0.85, 1, 0.85, 0.48, 0, 0.5, 0.85, 0.5, 0.4, 0.5, 0.95, 0],
  S: [0, 0.92, 0.95, 0.92, 0.08, 1, 0.08, 0.5, 0, 0.5, 1, 0.5, 0.92, 0.5, 0.92, 0, 0.05, 0.08, 1, 0.08],
  W: [0, 1, 0.25, 0, 0.25, 0, 0.5, 0.75, 0.5, 0.75, 0.75, 0, 0.75, 0, 1, 1],
  Z: [0, 0.92, 1, 0.92, 0.95, 0.92, 0.05, 0.08, 0, 0.08, 1, 0.08],
};
function lunette(out, tier, face, way, slope) {
  const [z0, x0, x1] = face;
  const top = site.doors.height + 0.07;
  const plane = (y) => z0 + way * slope * max(0, y - top);
  const front = unit([0, -slope, way]);
  const at = (x, y, d = 0) => shift([x, y, plane(y)], front, d);
  /** Half opening of the vault above the doors, 0.35 m inside its glass. */
  const arch = (y) => {
    const z = plane(y);
    const h = (y - Y0) / (crest(z) - 0.35 - Y0);
    if (h >= 1) return 0;
    const n = roundness(z);
    return (halfWidth(z) - 0.35) * (1 - h ** n) ** (1 / n);
  };
  let peak = top;
  while (arch(peak + 0.02) > 0) peak += 0.02;
  const mid = middle(z0);
  const count = [2, 4, 8, 14][tier];
  const heights = Array.from({ length: count + 1 }, (_, i) => top + (peak - top) * sin((PI * i) / (2 * count)));
  const edge = heights.map((y, i) => (i === count ? 0 : arch(y)));
  const plate = (slot, a, b, c, d, tone) => patch(out, slot, [a, b, c, d], tone, front);
  for (let i = 0; i < count; i++)
    plate('front', at(mid - edge[i], heights[i]), at(mid + edge[i], heights[i]), at(mid + edge[i + 1], heights[i + 1]), at(mid - edge[i + 1], heights[i + 1]), lunetteTone);
  // Doors and side lights.
  const door = (x, y, d = 0) => [x, y, z0 + way * d];
  // Where the vault comes down inside the ends of the door row, the row follows it.
  const roof = (x) => {
    let y = Y0;
    while (y < top && arch(y + 0.05) > abs(x - mid)) y += 0.05;
    return min(y, top);
  };
  const [t0, t1] = [max(x0, mid - edge[0]), min(x1, mid + edge[0])];
  patch(out, 'front', [door(x0, -0.35), door(x1, -0.35), door(x1, roof(x1)), door(x0, roof(x0))], doorTone, [0, 0, way]);
  patch(out, 'front', [door(x0, roof(x0)), door(x1, roof(x1)), door(t1, top), door(t0, top)], doorTone, [0, 0, way]);
  const stick = (a, b, w, d) => beam(out, 'steel', a, b, w, d, frame);
  if (tier === 0) return;
  stick(door(t0, top, 0.02), door(t1, top, 0.02), 0.2, 0.34);
  for (let i = 0; i < count; i++)
    for (const s of [-1, 1]) stick(at(mid + s * edge[i], heights[i]), at(mid + s * edge[i + 1], heights[i + 1]), 0.2, 0.26);
  const step = tier === 1 ? 3.1 : 1.55;
  const reach = (x) => {
    let y = top;
    while (y < peak && arch(y) > abs(x - mid)) y += 0.05;
    return y;
  };
  const columns = [];
  for (let x = -4 * step; x <= 4 * step; x += step) if (abs(x) < edge[0] - 0.4) columns.push(x + mid);
  for (const x of columns) stick(at(x, top), at(x, reach(x)), 0.11, 0.18);
  if (tier < 2) return;
  const bounds = [mid - edge[0], ...columns, mid + edge[0]];
  for (let i = 1; i < bounds.length; i++)
    for (let y = top + (i % 2 ? 1.95 : 1.15); y < peak; y += 1.8) {
      const w = arch(y);
      const [a, b] = [max(bounds[i - 1], mid - w), min(bounds[i], mid + w)];
      if (b - a > 0.35) stick(at(a, y), at(b, y), 0.1, 0.16);
    }
  const leaves = Math.round((x1 - x0) / (tier === 3 ? 0.82 : 1.64));
  for (let i = 0; i <= leaves; i++) {
    const x = x0 + ((x1 - x0) * i) / leaves;
    stick(door(x, -0.3), door(x, roof(x)), i % 2 || tier === 2 ? 0.07 : 0.12, 0.12);
  }
  stick(door(x0, 0.18), door(x1, 0.18), 0.1, 0.1);
  if (way < 0) return;
  const text = 'WARSZAWA ZACHODNIA';
  const [size, pitch, y0] = [0.38, 0.4, 3.66];
  for (const [i, letter] of [...text].entries()) {
    const s = strokes[letter] ?? [];
    const u = mid - 2.7 + i * pitch;
    for (let k = 0; k < s.length; k += 4) {
      const wide = letter === 'I' ? 0.2 : 0.27;
      const [a, b] = [
        [u + s[k] * wide, y0 + s[k + 1] * size],
        [u + s[k + 2] * wide, y0 + s[k + 3] * size],
      ];
      const l = hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [(-(b[1] - a[1]) / l) * 0.032, ((b[0] - a[0]) / l) * 0.032];
      const d = 0.16 + 0.03 * ((k / 4) % 2);
      patch(out, 'sign', [at(a[0] - nx, a[1] - ny, d), at(b[0] - nx, b[1] - ny, d), at(b[0] + nx, b[1] + ny, d), at(a[0] + nx, a[1] + ny, d)], blue, front);
    }
  }
  // The operator's hexagon in front of the name.
  const [cx, cy] = [mid - 3.4, y0 + size / 2];
  const hex = (r, d) => [
    [-0.52, 0],
    [-0.36, 0.23],
    [0.36, 0.23],
    [0.52, 0],
    [0.36, -0.23],
    [-0.36, -0.23],
  ].map(([x, y]) => at(cx + x * r, cy + y * r, d));
  const plateOf = (ring, tone) => {
    patch(out, 'sign', [ring[0], ring[1], ring[2], ring[3]], tone, front);
    patch(out, 'sign', [ring[0], ring[3], ring[4], ring[5]], tone, front);
  };
  plateOf(hex(1, 0.16), blue);
  plateOf(hex(0.82, 0.2), dial);
}

// ---- Low granite walls, floor, stair well and lifts. ----
function base(out, tier) {
  for (const line of site.plinth) {
    const side = sign(line[0][0]);
    const inside = line.map(([x, z]) => [x - side * 1.05, z]);
    for (let i = 1; i < line.length; i++) {
      const [a, b, c, d] = [line[i - 1], line[i], inside[i], inside[i - 1]];
      const P = ([x, z], y) => [x, y, z];
      patch(out, 'footing', [P(a, FOOT), P(b, FOOT), P(b, Y0), P(a, Y0)], granite, [side, 0, 0]);
      patch(out, 'footing', [P(d, FLOOR), P(c, FLOOR), P(c, Y0), P(d, Y0)], granite, [-side, 0, 0]);
      patch(out, 'footing', [P(a, Y0), P(b, Y0), P(c, Y0), P(d, Y0)], granite, [0, 1, 0]);
    }
    for (const [i, way] of [
      [0, 1],
      [line.length - 1, -1],
    ]) {
      const [a, b] = [line[i], inside[i]];
      patch(out, 'footing', [[a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], Y0, b[1]], [a[0], Y0, a[1]]], granite, [0, 0, way]);
    }
  }
  const [right, left] = site.plinth.map((line) => line.map(([x, z]) => [x - sign(x) * 1.05, z]));
  for (let i = 1; i < right.length; i++)
    patch(out, 'paving', [[left[i - 1][0], FLOOR, left[i - 1][1]], [right[i - 1][0], FLOOR, right[i - 1][1]], [right[i][0], FLOOR, right[i][1]], [left[i][0], FLOOR, left[i][1]]], paving, [0, 1, 0]);
  for (const [i, way] of [
    [0, 1],
    [right.length - 1, -1],
  ])
    patch(out, 'footing', [[left[i][0], FOOT, left[i][1]], [right[i][0], FOOT, right[i][1]], [right[i][0], FLOOR, right[i][1]], [left[i][0], FLOOR, left[i][1]]], granite, [0, 0, way]);
  // The way down to the hall is drawn as a dark field with a glass balustrade.
  const [x0, x1, z0, z1] = [-3.4, 1, -10, 6.4];
  const up = [0, 1, 0];
  patch(out, 'paving', [[x0, FLOOR + 0.05, z0], [x0, FLOOR + 0.05, z1], [x1, FLOOR + 0.05, z1], [x1, FLOOR + 0.05, z0]], well, up);
  if (tier < 2) return;
  for (const [a, b] of [
    [[x0, z0], [x0, z1]],
    [[x1, z0], [x1, z1]],
    [[x0, z0], [x1, z0]],
  ]) {
    beam(out, 'steel', [a[0], 1.15, a[1]], [b[0], 1.15, b[1]], 0.07, 0.07, lift);
    const way = a[0] === b[0] ? [1, 0, 0] : [0, 0, 1];
    patch(out, 'glass', [[a[0], FLOOR, a[1]], [b[0], FLOOR, b[1]], [b[0], 1.1, b[1]], [a[0], 1.1, a[1]]], pane, way);
  }
  // Two lifts, as mapped.
  for (const x of [1.72, 3.12]) {
    const F = wallFace([x - 0.62, 6.1], [x + 0.62, 6.1]);
    fbox(out, 'steel', F, 0, F.length, FLOOR, 2.9, -1.7, 0, lift);
    fbox(out, 'steel', F, 0.16, F.length - 0.16, FLOOR, 2.3, 0, 0.05, frame);
  }
}

// ---- Clock tower in front of the station. ----
function clockTower(out, tier) {
  const ring = outwardRing(site.clock);
  const TOP = 20;
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]);
    const W = F.length;
    const wall = (y0, y1, slot, tone) => quad4(out, slot, F.P(0, y0, 0), F.P(W, y0, 0), F.P(W, y1, 0), F.P(0, y1, 0), tone);
    wall(FOOT, 0.4, 'footing', granite);
    wall(0.4, TOP, 'tower', metal);
    if (tier > 1)
      for (const y of [3.6, 6.8, 10, 13.2, 15.2]) fbox(out, 'tower', F, 0, W, y, y + 0.06, 0, 0.04, metalDark);
    if (W < 4) continue;
    const sides = [10, 16, 24, 36][tier];
    const at = (r, a, d) => F.P(W / 2 + r * cos(a), 17.7 + r * sin(a), d);
    const disc = (r, d, slot, tone) => {
      for (let k = 0; k < sides; k++) tri(out, slot, at(0, 0, d), at(r, (2 * PI * k) / sides, d), at(r, (2 * PI * (k + 1)) / sides, d), tone);
    };
    disc(1.86, 0.05, 'tower', metalDark);
    disc(1.75, 0.09, 'sign', dial);
    if (tier === 0) continue;
    const mark = (r0, r1, a, w, d) => {
      const [c, s] = [cos(a), sin(a)];
      const p = (r, k) => F.P(W / 2 + r * c - s * k * w, 17.7 + r * s + c * k * w, d);
      quad4(out, 'sign', p(r0, -1), p(r1, -1), p(r1, 1), p(r0, 1), ink);
    };
    for (let k = 0; k < 12; k++) mark(k % 3 ? 1.42 : 1.3, 1.62, (PI * k) / 6, 0.045, 0.13);
    mark(-0.2, 0.95, PI * 0.72, 0.07, 0.13);
    mark(-0.25, 1.4, PI * 0.18, 0.045, 0.17);
  }
  const [a, b, c, d] = ring.map(([x, z]) => [x, TOP, z]);
  patch(out, 'tower', [a, b, c, d], metalDark, [0, 1, 0]);
}

function build(out, tier) {
  base(out, tier);
  lunette(out, tier, site.doors.front, 1, 0.39);
  lunette(out, tier, site.doors.rear, -1, 0);
  vault(out, tier);
  clockTower(out, tier);
}
const level = (tier, options) =>
  layered(
    outward((out) => build(out, tier), { grade: FOOT, ...options }),
    { over: ['footing', 'paving', 'tower', 'front', 'glass', 'steel', 'sign'], grade: FOOT },
  );
export const buildSkyline = level(0, { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = level(1, { maxTriangles: 4000, dropUnseen: true });
export const buildStreet = level(2, { maxTriangles: 16000 });
export const buildCloseup = level(3, {});
