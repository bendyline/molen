/**
 * Irina Viner-Usmanova Gymnastics Palace, Luzhniki: a glazed box under a silver roof that runs in five
 * growing waves and falls to the ground at the southeast end, with a wide gold soffit all round.
 *
 * Frame: +X southeast (the tall end), +Z southwest (the forecourt), Y = 0 the pavement. Along the
 * building everything is measured in glazing strips `u` from the west corner of the glass, because the
 * wave tables below were read from two photographs on the grid of the glazing (`x = X0 + STRIP * u`).
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { abox, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  silver: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.2 },
  lip: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.2 },
  gold: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'gold aluminium tiles',
    roughness: 0.42,
    metallic: 0.3,
  },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  joint: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'dark glazing joints',
    roughness: 0.8,
    metallic: 0.05,
  },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'mirrored glazing strips',
    roughness: 0.24,
    metallic: 0.18,
  },
};

const STRIP = 1.3634;
const RISE = 1.3333; // Metres in one unit of the height tables.
const PANEL = 2.05 * RISE; // Height of one pane.
const X0 = -64.65; // West corner of the glass.
const WALL = 40.4; // Half width between the long glass walls.
const LIP = 1.1; // Thickness of the rounded roof edge.
const END_WALL = 62.5; // Glass behind the arch of the southeast end.
const xAt = (u) => X0 + STRIP * u;

/** Top of the long glass wall and outer edge of the roof: [strip, height]. */
const GLASS = [
  [0, 10.15], [4, 10.4], [9.8, 11.17], [15, 10.75], [19, 10.2], [22, 10.2], [24.5, 11.1], [27, 12],
  [29.5, 12.45], [32.5, 12.1], [35.5, 11.3], [38, 10.4], [40.7, 10.15], [43, 10.6], [46, 12.3], [50, 13.9],
  [52.5, 13.7], [55.2, 12.9], [57, 11.3], [59.3, 10.2], [61.5, 10.15], [63.5, 11.3], [66, 14.1], [69, 15.5],
  [71.5, 15.2], [74, 14], [76.5, 11.5], [79, 10.25], [81, 10.8], [82.6, 13.3], [84.4, 16.4], [85.6, 17.6],
  [88, 17.85],
];
const EDGE = [
  [-3.374, 13.5], [0, 13.3], [3.5, 13.7], [9, 14.9], [12, 14.6], [16, 13.6], [20, 13.2], [24, 14.7],
  [28, 16.7], [31, 17.2], [34.5, 15.6], [38, 13.7], [40.3, 13.2], [44, 15.3], [48, 18.4], [51, 19.2],
  [54, 17.6], [57.5, 14.1], [60, 13.1], [63, 15], [66, 19], [69.5, 21.7], [72.5, 21], [76, 16.5],
  [79, 13.2], [80.5, 13.3], [82, 15.8], [84, 22], [86, 26], [88, 26.93],
];
/** The fall at the southeast end, from the last crest to the ground: [strip, height]. */
const GLASS_FALL = [
  [88, 17.85], [89.7, 17.7], [91.5, 17], [92.4, 16.1], [93.1, 15], [93.8, 13.4], [94.5, 11.1], [94.8, 8.4],
  [95, 6.5], [95.2, 4.4], [95.35, 2.6], [95.5, 0],
];
const EDGE_FALL = [
  [88, 26.93], [89.7, 26.3], [90.9, 25.1], [92.1, 23.2], [93, 21.5], [93.9, 19.4], [94.6, 17.2], [95.2, 14.9],
  [95.7, 12.6], [96.1, 10.4], [96.5, 7.8], [96.9, 5.2], [97.2, 2.7], [97.4, 0],
];

/** The same fall along the middle of the building, down to the top of the arch. */
const MIDDLE_FALL = [[88, 19.05], [90.6, 18.2], [92.1, 16.9], [93.2, 15.3], [94.2, 12.6], [95.3, 9.8], [96.6, 8.1]];
/**
 * How much the middle of the roof stands above its edges, metres: an arch over most of the length, a
 * saddle at the last crest, where only the two edges rise to the full height.
 */
const MIDDLE = [[-3.374, 4.05], [50, 4.05], [60, 5], [69.5, 2.2], [79.5, 5.8], [88, 25.4 - 26.93 * RISE]];

const GOLD = ['c9a349', 'd6b25a', 'b8913b', 'cfab52', 'bd973f'].map((c) => rgb(c));
const SILVER = [rgb('b9bdbd'), rgb('b2b7b8')];
const LIP_COLOR = rgb('a9aeaf');
const JOINT = rgb('252b2f');
const GLAZING = ['8397a3', '8f9ea5', '7b909d'].map((c) => rgb(c));
const LOW_GLAZING = ['6c7e89', '758690', '64767f'].map((c) => rgb(c));
const FIN = rgb('c3c7c5');
const CONCRETE = rgb('9b9992');
const PAVING = rgb('8c8b86');
const CANOPY = rgb('7f8c91');
const PILLAR = rgb('bdbbb4');
const DOOR = rgb('2f393f');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/** Smooth curve through a table that never overshoots its points (Fritsch-Carlson). */
function curve(table) {
  const n = table.length;
  const slope = table.slice(1).map(([x, y], i) => (y - table[i][1]) / (x - table[i][0]));
  const m = table.map((_, i) => {
    if (i === 0 || i === n - 1) return i === 0 ? slope[0] : slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x) => {
    const i = clamp(table.findIndex(([q]) => q >= x) - 1, 0, n - 2);
    const at = x > table[n - 1][0] ? n - 2 : i;
    const h = table[at + 1][0] - table[at][0];
    const t = clamp((x - table[at][0]) / h, 0, 1);
    const [y0, y1] = [table[at][1], table[at + 1][1]];
    const [t2, t3] = [t * t, t * t * t];
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[at] + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * m[at + 1];
  };
}
const glassTop = curve(GLASS);
const edgeTop = curve(EDGE);
/** Strip of a falling table at a height given as a share of its crest. */
function fallAt(table, share) {
  const y = share * table[0][1];
  const i = Math.max(1, table.findIndex(([, h]) => h <= y + 1e-9));
  const [[u0, y0], [u1, y1]] = [table[i - 1], table[i]];
  return lerp(u0, u1, clamp((y0 - y) / (y0 - y1), 0, 1));
}
const glassFall = curve(GLASS_FALL.map(([u, y]) => [u, y]));
const wallTop = (u) => (u <= 88 ? glassTop(u) : glassFall(u)) * RISE;

/** Half width of the roof at its edge: the overhang grows toward the tall end and draws in at its foot. */
const roofHalf = (u) => (u < 88 ? lerp(45, 45.9, clamp(u / 88, 0, 1)) : lerp(45.9, 44.4, (u - 88) / 9.4));
/** Share of the difference between middle and edge that a point across the roof takes. */
const hump = (z, half) => {
  const t = Math.abs(z) / half;
  return t < 1 ? Math.pow(Math.cos((t * Math.PI) / 2), 2) : 0;
};
const lifts = curve(MIDDLE);
const middle = (z, u) => hump(z, roofHalf(u) * lerp(0.82, 1, clamp((u - 60) / 24, 0, 1)));
/** Lower edge of the roof at the southeast end: one wide arch over the ground. */
const archAt = (z) => {
  const t = clamp(Math.abs(z) / 44.4, 0, 1);
  return t >= 1 ? 0 : 10.8 * Math.pow(Math.cos((t * Math.PI) / 2), 1.5);
};
/** Rounding of the roof edge, by the distance from it. */
const round = (d) => LIP * Math.sqrt(1 - Math.pow(1 - clamp(d / LIP, 0, 1), 2));

/** A triangle turned to look along `look`. */
function face(out, slot, a, b, c, look, color) {
  const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  if (Math.hypot(...n) < 1e-5) return;
  if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) tri(out, slot, a, c, b, color);
  else tri(out, slot, a, b, c, color);
}
function patch(out, slot, a, b, c, d, look, color, other = color) {
  face(out, slot, a, b, c, look, color);
  face(out, slot, a, c, d, look, other);
}

const LEVELS = {
  master: {
    stations: [0, 0.19, 0.595, ...Array.from({ length: 72 }, (_, i) => 1.5 + (i * 86.5) / 71)],
    fall: 16, bands: 18, rim: [0, 0.35, 1.1], soffit: 4, strip: 1, end: 30,
  },
  district: {
    stations: [0, 0.595, ...Array.from({ length: 43 }, (_, i) => 3 + (i * 85) / 42)],
    fall: 10, bands: 12, rim: [0, 1.1], soffit: 2, strip: 4, end: 20,
  },
  skyline: {
    stations: [0, 5, 10, 15, 20.5, 25, 28.5, 32, 36, 40.5, 44.5, 48, 52, 56, 60, 63.5, 67, 71.5, 75.5, 79.5, 82, 84.5, 88],
    fall: 5, bands: 6, rim: [0], soffit: 1, strip: 0, end: 6,
  },
};
/** Outer strip that belongs to a strip of the glass: the northwest corner is mitred. */
const outer = (u) => (u < 9.5 ? u - 3.374 * (1 - u / 9.5) : u);

/** Rows of the roof edge: glass top, roof edge, direction the edge faces. */
function profile(level) {
  const rows = level.stations.map((u) => {
    const o = outer(u);
    const [a, b] = [edgeTop(Math.max(-3.374, o - 0.05)), edgeTop(Math.min(88, o + 0.05))];
    const s = ((b - a) * RISE) / (0.1 * STRIP);
    const k = Math.hypot(1, s);
    return { u, o, glass: [xAt(u), wallTop(u)], edge: [xAt(o), edgeTop(o) * RISE], up: [-s / k, 1 / k], fall: null };
  });
  for (let i = 1; i <= level.fall; i++) {
    // Close steps over the shoulder, wider ones down the wall.
    const t = i / level.fall;
    const share = 1 - Math.pow(t, 1.25);
    const o = fallAt(EDGE_FALL, share);
    const inner = Math.pow(share, 0.92);
    const [a, b] = [fallAt(EDGE_FALL, Math.min(1, share + 0.02)), fallAt(EDGE_FALL, Math.max(0, share - 0.02))];
    const dx = (b - a) * STRIP;
    const dy = -(Math.min(1, share + 0.02) - Math.max(0, share - 0.02)) * EDGE_FALL[0][1] * RISE;
    const k = Math.hypot(dx, dy);
    rows.push({
      u: fallAt(GLASS_FALL, inner), o,
      glass: [xAt(fallAt(GLASS_FALL, inner)), inner * GLASS_FALL[0][1] * RISE],
      edge: [xAt(o), share * EDGE_FALL[0][1] * RISE],
      up: [-dy / k, dx / k], fall: share,
    });
  }
  return rows;
}

function roof(out, level, rows) {
  const crest = EDGE_FALL[0][1] * RISE;
  const half = level.bands / 2;
  /** Columns from the northeast edge to the southwest one: [share of the inner width, distance from the edge]. */
  const columns = [];
  for (const d of level.rim) columns.push([-1, d]);
  for (let i = 1; i < level.bands; i++) columns.push([(i - half) / half, null]);
  for (const d of [...level.rim].reverse()) columns.push([1, d]);
  const last = level.rim.at(-1);
  const point = (row, [s, d]) => {
    const h = roofHalf(row.o);
    const z = d === null ? s * (h - last) : s * (h - d);
    const side = d === null ? h - Math.abs(z) : d;
    const weight = middle(z, Math.min(row.o, 88));
    const lift = weight * lifts(Math.min(row.o, 88));
    let [x, y] = [row.edge[0], row.edge[1] + lift];
    let away = Math.min(side, x + 69.25);
    if (row.fall !== null) {
      const low = archAt(z);
      const top = crest + lift;
      y = low + (top - low) * row.fall;
      const [c0, c1] = [MIDDLE_FALL[0][1], MIDDLE_FALL.at(-1)[1]];
      const inner = xAt(fallAt(MIDDLE_FALL, (c1 + (c0 - c1) * row.fall) / c0));
      x = lerp(row.edge[0], inner, weight);
      away = Math.min(away, y - low);
      if (row.fall === 0) away = 0;
    }
    const off = level.rim.length > 1 ? round(away) : LIP * 0.7 * (side > 0.01 ? 1 : 0);
    return [x + row.up[0] * off, y + row.up[1] * off, z];
  };
  const grid = rows.map((row) => columns.map((column) => point(row, column)));
  for (let i = 1; i < rows.length; i++)
    for (let j = 1; j < columns.length; j++) {
      const near = columns[j][1] !== null && columns[j - 1][1] !== null;
      const look = [rows[i].up[0], rows[i].up[1], near ? (j < columns.length / 2 ? -0.8 : 0.8) : 0];
      patch(out, near ? 'lip' : 'silver', grid[i - 1][j - 1], grid[i - 1][j], grid[i][j], grid[i][j - 1], look, near ? LIP_COLOR : SILVER[j % 2]);
    }
  return { grid, columns };
}

/** The gold tiles between the glass and the roof edge, on both long sides and over the northwest end. */
function soffit(out, level, rows, grid, columns) {
  const m = level.soffit;
  const strip = (a, b, look, seed) => {
    // a and b: [inner, outer] points of two neighbouring lines.
    for (let k = 0; k < m; k++) {
      const at = ([p, q], t) => p.map((v, i) => lerp(v, q[i], t));
      const [p0, p1, q0, q1] = [at(a, k / m), at(a, (k + 1) / m), at(b, k / m), at(b, (k + 1) / m)];
      const tone = (n) => GOLD[(seed * 3 + k * 2 + n * 4 + ((seed * k) % 3)) % GOLD.length];
      if ((seed + k) % 2) {
        face(out, 'gold', p0, p1, q1, look, tone(0));
        face(out, 'gold', p0, q1, q0, look, tone(1));
      } else {
        face(out, 'gold', p0, p1, q0, look, tone(0));
        face(out, 'gold', p1, q1, q0, look, tone(1));
      }
    }
  };
  for (const s of [-1, 1]) {
    const column = s < 0 ? 0 : columns.length - 1;
    const lines = rows.map((row, i) => [[...row.glass, s * WALL], grid[i][column]]);
    for (let i = 1; i < lines.length; i++) strip(lines[i - 1], lines[i], [0, -0.5, s], i);
  }
  const lines = columns.map((_, j) => {
    const edge = grid[0][j];
    const z = (edge[2] / roofHalf(-3.374)) * WALL;
    return [[X0, endTop(z), z], edge];
  });
  for (let j = 1; j < lines.length; j++) strip(lines[j - 1], lines[j], [-1, -0.5, 0], j);
}
/** Top of the glass at the northwest end. */
const endTop = (z) => (10.15 + 2.75 * hump(z, 0.82 * WALL)) * RISE;

/**
 * A glass wall in strips one pane wide, each strip's joints a quarter of a pane above its neighbour's.
 * `at(v, y, d)` is the point at distance v along the wall, height y and d metres in front of it.
 */
function glassWall(out, { strips, width, top, at, look, first, step = 1, slices = () => 1 }) {
  const gap = 0.07;
  for (let i = 0; i < strips; i++) {
    const [a, b] = [i * width, (i + 1) * width];
    const n = slices(i);
    const cut = Array.from({ length: n + 1 }, (_, k) => lerp(a, b, k / n));
    for (let k = 0; k < n; k++) {
      const [y0, y1] = [top(cut[k]), top(cut[k + 1])];
      patch(out, 'joint', at(cut[k], 0, 0), at(cut[k + 1], 0, 0), at(cut[k + 1], y1 + 0.12, 0), at(cut[k], y0 + 0.12, 0), look, JOINT);
    }
    const s = first + i * step;
    const phase = (((0.153 + (s - 1) / 4) % 1) + 1) % 1;
    const joints = [0.1];
    for (let y = phase * PANEL; y < 30; y += PANEL) if (y > 0.7) joints.push(y);
    const pane = Array.from({ length: n + 1 }, (_, k) => lerp(a + gap / 2, b - gap / 2, k / n));
    const tops = pane.map((v) => top(v) - 0.1);
    for (let j = 0; j + 1 < joints.length; j++) {
      const [lo, hi] = [joints[j] + gap / 2, joints[j + 1] - gap / 2];
      const tones = hi < 3.6 ? LOW_GLAZING : GLAZING;
      const color = tones[(((s * 2 + j * ((s % 3) + 1)) % 3) + 3) % 3];
      for (let k = 0; k < n; k++) {
        let [v0, v1] = [pane[k], pane[k + 1]];
        let [t0, t1] = [Math.min(hi, tops[k]), Math.min(hi, tops[k + 1])];
        if (t0 <= lo && t1 <= lo) continue;
        if (t0 < lo) [v0, t0] = [lerp(v0, v1, (lo - t0) / (t1 - t0)), lo];
        if (t1 < lo) [v1, t1] = [lerp(v1, v0, (lo - t1) / (t0 - t1)), lo];
        patch(out, 'glazing', at(v0, lo, 0.05), at(v1, lo, 0.05), at(v1, t1, 0.05), at(v0, t0, 0.05), look, color);
      }
    }
  }
}
/** The same wall for the far levels: whole bays with a darker entrance storey. */
function plainWall(out, { cuts, top, at, look }) {
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const [p, q] = [top(a), top(b)];
    const [m, n] = [Math.min(3.3, p), Math.min(3.3, q)];
    patch(out, 'glazing', at(a, 0, 0), at(b, 0, 0), at(b, n, 0), at(a, m, 0), look, LOW_GLAZING[i % 3]);
    patch(out, 'glazing', at(a, m, 0), at(b, n, 0), at(b, q, 0), at(a, p, 0), look, GLAZING[i % 3]);
  }
}

function walls(out, level, rows) {
  const detailed = level.strip === 1;
  for (const s of [-1, 1]) {
    const at = (v, y, d) => [X0 + v, y, s * (WALL + d)];
    if (detailed)
      glassWall(out, { strips: 96, width: (95.5 * STRIP) / 96, top: (v) => wallTop(v / STRIP), at, look: [0, 0, s], first: 1, slices: (i) => (i > 90 ? 4 : 1) });
    else plainWall(out, { cuts: rows.map((row) => row.glass[0] - X0), top: (v) => wallTop(v / STRIP), at, look: [0, 0, s] });
    // The inner side of the last bay, seen through the arch.
    patch(out, 'joint', [END_WALL, 0, s * (WALL - 0.03)], [X0 + 95.45 * STRIP, 0, s * (WALL - 0.03)], [X0 + 95.2 * STRIP, 4, s * (WALL - 0.03)], [END_WALL, 14, s * (WALL - 0.03)], [0, 0, -s], JOINT);
  }
  // Northwest end, from the west corner to the north one.
  const west = (v, y, d) => [X0 - d, y, WALL - v];
  const count = 59;
  const width = (2 * WALL) / count;
  if (detailed) glassWall(out, { strips: count, width, top: (v) => endTop(WALL - v), at: west, look: [-1, 0, 0], first: 0, step: -1 });
  else plainWall(out, { cuts: Array.from({ length: level.end + 1 }, (_, i) => (i * 2 * WALL) / level.end), top: (v) => endTop(WALL - v), at: west, look: [-1, 0, 0] });
  if (level.strip) {
    // Upright fins, two or three strips apart.
    const fins = [3, 6, 8, 11, 13, 16, 18, 20, 22, 25, 27, 30, 32, 35, 37, 40, 42, 45, 47, 50, 52, 55, 57];
    for (const k of fins.filter((_, i) => detailed || i % 2 === 0)) {
      const z = WALL - k * width;
      abox(out, 'steel', [X0 - 0.6, 0, z - 0.17], [X0 - 0.02, endTop(z) + 0.1, z + 0.17], FIN, { bottom: false });
    }
  }
  // Southeast end: glass set back behind the arch, and the underside of the roof before it.
  const arch = (v) => archAt(v - WALL) + 0.4;
  const east = (v, y, d) => [END_WALL + d, y, v - WALL];
  if (detailed) glassWall(out, { strips: count, width, top: arch, at: east, look: [1, 0, 0], first: 3 });
  else plainWall(out, { cuts: Array.from({ length: level.end + 1 }, (_, i) => (i * 2 * WALL) / level.end), top: arch, at: east, look: [1, 0, 0] });
}

function underArch(out, grid) {
  const row = grid.at(-1);
  for (let j = 1; j < row.length; j++) {
    // Outside the long walls it ends at the foot of the gold soffit.
    const back = ([x, y, z]) => {
      const t = (Math.abs(z) - WALL) / (44.4 - WALL);
      return t > 0 ? [Math.min(x, lerp(xAt(95.5), xAt(97.4), t)), y, z] : [END_WALL, y + 0.25, z];
    };
    patch(out, 'lip', row[j - 1], row[j], back(row[j]), back(row[j - 1]), [0, -1, 0], LIP_COLOR);
  }
}

/** Ground storey of the forecourt side: long canopy on thick pillars, and a small glass canopy by the south corner. */
function entrances(out, level) {
  const z = WALL + 0.06;
  abox(out, 'steel', [xAt(50), 3.0, z], [xAt(86.4), 3.35, z + 1.7], CANOPY);
  abox(out, 'steel', [xAt(87), 2.8, z], [xAt(91.2), 3.0, z + 1.6], CANOPY);
  if (!level.strip) return;
  for (const u of [54, 62, 70, 78]) abox(out, 'base', [xAt(u) - 0.55, 0, z], [xAt(u) + 0.55, 3.0, z + 1], PILLAR, { bottom: false });
  if (level.strip > 1) return;
  for (const [u, leaves] of [[58, 4], [66, 4], [74, 4], [89.1, 2]]) {
    const w = leaves * 0.5;
    abox(out, 'glazing', [xAt(u) - w, 0.06, z], [xAt(u) + w, 2.5, z + 0.1], DOOR, { bottom: false });
    for (let i = 0; i <= leaves; i++) abox(out, 'steel', [xAt(u) - w + i - 0.05, 0.06, z], [xAt(u) - w + i + 0.05, 2.6, z + 0.18], FIN, { bottom: false });
    abox(out, 'steel', [xAt(u) - w - 0.05, 2.5, z], [xAt(u) + w + 0.05, 2.62, z + 0.2], FIN);
  }
}

function ground(out) {
  abox(out, 'base', [X0 - 0.75, -1.2, -WALL - 0.4], [xAt(95.4), 0.08, WALL + 0.4], PAVING, { bottom: false });
  // Footings where the roof comes down.
  for (const s of [-1, 1]) {
    const [a, b] = [s * (WALL + 0.45), s * 44.3].sort((p, q) => p - q);
    abox(out, 'base', [xAt(95.5), -1.2, a], [68.7, 0.14, b], CONCRETE, { bottom: false });
  }
}

function palace(out, name) {
  const level = LEVELS[name];
  const rows = profile(level);
  const { grid, columns } = roof(out, level, rows);
  soffit(out, level, rows, grid, columns);
  walls(out, level, rows);
  underArch(out, grid);
  entrances(out, level);
  ground(out);
}
export const buildModel = (out) => palace(out, 'master');
export const buildDistrict = (out) => palace(out, 'district');
export const buildSkyline = (out) => palace(out, 'skyline');
