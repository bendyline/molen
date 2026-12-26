import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  arch: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  ballast: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.97 },
  sleepers: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  rock: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.98 },
};
const tint = Object.fromEntries(
  Object.entries({
    masonry: 'b8ae9d',
    upper: 'cbc2b0',
    dark: '999184',
    damp: '878074',
    arch: 'bcb1a0',
    lining: '6d6a63',
    ballast: '8e8d86',
    sleepers: '645b50',
    rail: '545654',
    guard: '705844',
    mast: '747a70',
  }).map(([key, value]) => [key, rgb(value)]),
);

const { span, stations, points, grade, pierFoundations, physicalWidth } = plan;
const half = physicalWidth / 2;
const spacing = span / 6;
const pierHalf = 1.41;
const openingHalf = spacing / 2 - pierHalf;
const spring = -openingHalf - 2.32;

function centerline(s) {
  let i = 1;
  while (i < stations.length - 1 && s > stations[i]) i++;
  const t = (s - stations[i - 1]) / (stations[i] - stations[i - 1]);
  return points[i - 1].map((p, j) => p + (points[i][j] - p) * t);
}
export function point(s, y, offset = 0) {
  const [x, z] = centerline(s);
  const before = centerline(s - 0.17),
    after = centerline(s + 0.17);
  const dx = after[0] - before[0],
    dz = after[1] - before[1],
    length = Math.hypot(dx, dz);
  return [x - (dz * offset) / length, y + grade * s, z + (dx * offset) / length];
}
const row = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
function railStations(stage, first, last) {
  const selected = stations.filter((s, i) => s > first && s < last && (stage || i % 2 === 0));
  return [first, ...selected, last];
}

function sides(out, material, a, b, y0a, y0b, y1a, y1b, west, east, color, at = point) {
  for (const [offset, direction] of [
    [east, 1],
    [west, -1],
  ]) {
    const pa = at(a, y0a, offset),
      pb = at(b, y0b, offset);
    const qa = at(a, y1a, offset),
      qb = at(b, y1b, offset);
    if (direction > 0) quad4(out, material, pa, pb, qb, qa, color);
    else quad4(out, material, pb, pa, qa, qb, color);
  }
}
function deckSurface(out, material, a, b, ya, yb, west, east, color, upper = true, at = point) {
  const p = at(a, ya, east),
    q = at(b, yb, east);
  const r = at(b, yb, west),
    s = at(a, ya, west);
  if (upper) quad4(out, material, p, q, r, s, color);
  else quad4(out, material, s, r, q, p, color);
}
function endFace(out, material, s, lo, hi, west, east, color, westward = true, at = point) {
  const a = at(s, lo, west),
    b = at(s, lo, east),
    c = at(s, hi, east),
    d = at(s, hi, west);
  if (westward) quad4(out, material, a, b, c, d, color);
  else quad4(out, material, b, a, d, c, color);
}
function strip(
  out,
  material,
  rows,
  lo,
  hi,
  west,
  east,
  color,
  { bottom = true, caps = true, at = point } = {},
) {
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    sides(out, material, a, b, lo, lo, hi, hi, west, east, color, at);
    deckSurface(out, material, a, b, hi, hi, west, east, color, true, at);
    if (bottom) deckSurface(out, material, a, b, lo, lo, west, east, color, false, at);
  }
  if (caps) {
    endFace(out, material, rows[0], lo, hi, west, east, color, true, at);
    endFace(out, material, rows.at(-1), lo, hi, west, east, color, false, at);
  }
}

function masonryArch(out, i, stage) {
  const center = (i + 0.5) * spacing;
  const a = center - openingHalf,
    b = center + openingHalf;
  const y = (s) =>
    spring + Math.sqrt(Math.max(0, openingHalf * openingHalf - (s - center) * (s - center)));
  const sections = row(a, b, [8, 12, 22, 30][stage]);
  for (let j = 1; j < sections.length; j++) {
    const a = sections[j - 1],
      b = sections[j];
    const ya = y(a),
      yb = y(b);
    sides(out, 'masonry', a, b, ya, yb, -0.56, -0.56, -half, half, tint.masonry);
    deckSurface(out, 'arch', a, b, ya, yb, -half, half, tint.arch, false);
  }
  if (!stage) return;
  const ring = row(Math.PI, 0, stage === 3 ? 24 : stage === 2 ? 18 : 12);
  const p = (theta, outer, side) => {
    const radius = openingHalf + (outer ? 0.68 : 0.015);
    return point(
      center + radius * Math.cos(theta),
      spring + radius * Math.sin(theta),
      side * (half + 0.028),
    );
  };
  for (const side of [-1, 1]) {
    for (let j = 1; j < ring.length; j++) {
      const a = ring[j - 1],
        b = ring[j],
        short = stage === 3 ? 0.003 : 0;
      const q = [
        p(a - short, false, side),
        p(b + short, false, side),
        p(b + short, true, side),
        p(a - short, true, side),
      ];
      const color = j % 5 === 2 ? tint.upper : tint.arch;
      quad4(out, 'arch', ...(side === 1 ? q : q.toReversed()), color);
    }
  }
}

function pier(out, station, base, stage) {
  const rings = stage
    ? [
        [base - 6, 2.46, 3.06],
        [base, 2.46, 3.06],
        [base + 0.49, 2.46, 3.06],
        [base + 1.12, 2.18, 2.84],
        [spring - 0.58, pierHalf + 0.04, half + 0.03],
        [spring + 0.025, pierHalf, half],
      ]
    : [
        [base - 6, 2.35, 2.91],
        [spring + 0.025, pierHalf, half],
      ];
  const vertices = ([y, s, w]) => [
    point(station - s, y, -w),
    point(station + s, y, -w),
    point(station + s, y, w),
    point(station - s, y, w),
  ];
  for (let i = 1; i < rings.length; i++) {
    const lo = vertices(rings[i - 1]),
      hi = vertices(rings[i]);
    const color = i === 1 && stage > 0 ? tint.damp : i === 2 ? tint.dark : tint.masonry;
    for (let j = 0; j < 4; j++) {
      const next = (j + 1) % 4;
      quad4(out, 'masonry', lo[next], lo[j], hi[j], hi[next], color);
    }
  }
  const rows = railStations(stage, station - pierHalf, station + pierHalf);
  strip(out, 'masonry', rows, spring, -0.555, -half, half, tint.masonry, {
    caps: false,
    bottom: false,
  });
}

function masonry(out, stage) {
  for (let i = 0; i < 6; i++) masonryArch(out, i, stage);
  for (const [i, base] of pierFoundations.entries()) pier(out, (i + 1) * spacing, base, stage);
  strip(out, 'masonry', [0, pierHalf], -19.7, -0.55, -half, half, tint.masonry);
  // The last abutment stands against the rock, and its foot runs out in it.
  strip(out, 'masonry', [span - pierHalf, span, span + 2.6], -14, -0.55, -half, half, tint.masonry, {
    bottom: false,
  });
  const foot = (y, front) => [
    point(front, y, -half),
    point(span + 2.6, y, -half),
    point(span + 2.6, y, half),
    point(front, y, half),
  ];
  const [toe, top] = [foot(-26, span + 2.2), foot(-14, span - pierHalf)];
  for (let j = 0; j < 4; j++) {
    const next = (j + 1) % 4;
    quad4(out, 'masonry', toe[next], toe[j], top[j], top[next], tint.masonry);
  }
  quad4(out, 'masonry', ...toe, tint.masonry);
  const stations = railStations(stage, 0, span);
  strip(out, 'masonry', stations, -0.56, -0.27, -half - 0.065, half + 0.065, tint.upper, {
    bottom: false,
  });
  if (stage > 0) {
    for (const side of [-1, 1]) {
      const [a, b] = [side * (half - 0.215), side * (half + 0.055)].sort((a, b) => a - b);
      strip(out, 'masonry', stations, -0.27, 0.16, a, b, tint.upper, { bottom: false });
    }
  }
}

function track(out, stage) {
  const end = span + 8;
  const rows = railStations(stage, 0, end);
  strip(out, 'ballast', rows, -0.271, -0.08, -1.5, 1.5, tint.ballast, {
    caps: false,
    bottom: false,
  });
  if (stage > 0) {
    for (const s of row(0.4, end - 0.24, Math.floor(end / (stage === 1 ? 2.1 : 1.11))))
      strip(out, 'sleepers', [s - 0.094, s + 0.094], -0.089, -0.012, -0.89, 0.89, tint.sleepers, {
        bottom: false,
      });
  }
  for (const c of [-0.53, 0.53]) {
    strip(out, 'metal', rows, -0.018, 0.103, c - 0.03, c + 0.03, tint.rail, {
      caps: false,
      bottom: false,
    });
  }
  if (stage < 2) return;
  for (const side of [-1, 1]) {
    const c = side * (half - 0.082);
    for (const h of [0.54, 0.95])
      strip(
        out,
        'metal',
        railStations(stage, 0, span - 0.58),
        h,
        h + 0.038,
        c - 0.027,
        c + 0.027,
        tint.guard,
        { caps: false, bottom: false },
      );
    for (const s of row(0.64, span - 0.58, 49))
      strip(out, 'metal', [s - 0.028, s + 0.028], 0.14, 1.01, c - 0.027, c + 0.027, tint.guard, {
        bottom: false,
      });
  }
  for (const s of [9.2, 38.9, 72, 103.1]) {
    strip(out, 'metal', [s - 0.082, s + 0.082], -0.16, 5.34, -2.03, -1.87, tint.mast, {
      bottom: false,
    });
    strip(out, 'metal', [s - 0.033, s + 0.033], 5.08, 5.176, -1.94, 0.19, tint.mast, {
      bottom: false,
    });
  }
  strip(out, 'metal', rows, 5.08, 5.104, -0.012, 0.012, tint.rail, { caps: false, bottom: false });
}

const west = plan.westernApproach;
const westStations = [0];
for (let i = 1; i < west.centerline.length; i++) {
  const [ax, az] = west.centerline[i - 1];
  const [bx, bz] = west.centerline[i];
  westStations.push(westStations[i - 1] + Math.hypot(bx - ax, bz - az));
}
export const westernApproachLength = westStations.at(-1);

/** The retaining wall follows the finer source way. Align the two end sections to the rails
 * they meet, including the next native segment beyond the foot of the wall. */
export function westernApproachPoint(station, y, offset = 0) {
  const centers = west.centerline;
  let i = 1;
  while (i < westStations.length - 1 && station > westStations[i]) i++;
  const [ax, az] = centers[i - 1];
  const [bx, bz] = centers[i];
  const t = (station - westStations[i - 1]) / (westStations[i] - westStations[i - 1]);
  const tangent = (index) => {
    if (index === 0) {
      const a = point(0.17, 0),
        b = point(-0.17, 0);
      return [b[0] - a[0], b[2] - a[2]];
    }
    const from = index === centers.length - 1 ? centers[index] : centers[index - 1];
    const to = centers[index + 1] ?? west.continuation;
    const dx = to[0] - from[0],
      dz = to[1] - from[1];
    return [dx, dz];
  };
  const [dx0, dz0] = tangent(i - 1);
  const [dx1, dz1] = tangent(i);
  const norm0 = Math.hypot(dx0, dz0),
    norm1 = Math.hypot(dx1, dz1);
  const dx = (dx0 / norm0) * (1 - t) + (dx1 / norm1) * t;
  const dz = (dz0 / norm0) * (1 - t) + (dz1 / norm1) * t;
  const length = Math.hypot(dx, dz);
  return [
    ax + (bx - ax) * t - (dz * offset) / length,
    y + west.grade * station,
    az + (bz - az) * t + (dx * offset) / length,
  ];
}

function westernApproach(out, stage) {
  const at = westernApproachPoint;
  const run = stage ? westStations : [0, westernApproachLength];
  const profile = { at, bottom: false, caps: false };
  const foundation = (d) =>
    west.innerFoundation +
    (west.outerFoundation - west.innerFoundation) * (d / westernApproachLength);
  for (let i = 1; i < run.length; i++) {
    const a = run[i - 1],
      b = run[i];
    sides(
      out,
      'masonry',
      a,
      b,
      foundation(a),
      foundation(b),
      -0.28,
      -0.28,
      -half,
      half,
      tint.masonry,
      at,
    );
    deckSurface(out, 'masonry', a, b, -0.28, -0.28, -half, half, tint.upper, true, at);
  }
  endFace(
    out,
    'masonry',
    westernApproachLength,
    west.outerFoundation,
    -0.28,
    -half,
    half,
    tint.masonry,
    false,
    at,
  );
  strip(out, 'ballast', run, -0.28, -0.08, -1.5, 1.5, tint.ballast, profile);
  for (const c of [-0.53, 0.53])
    strip(out, 'metal', run, -0.018, 0.103, c - 0.03, c + 0.03, tint.rail, profile);
  if (!stage) return;
  for (const s of row(0.45, westernApproachLength - 0.32, stage === 1 ? 9 : 18))
    strip(out, 'sleepers', [s - 0.094, s + 0.094], -0.089, -0.012, -0.89, 0.89, tint.sleepers, {
      at,
      bottom: false,
    });
  const guardRun = [...run.filter((d) => d < west.guardLength), west.guardLength];
  for (const side of [-1, 1]) {
    const c = side * (half - 0.082);
    strip(out, 'masonry', guardRun, -0.28, 0.16, c - 0.135, c + 0.135, tint.upper, profile);
    endFace(
      out,
      'masonry',
      west.guardLength,
      -0.28,
      0.16,
      c - 0.135,
      c + 0.135,
      tint.upper,
      false,
      at,
    );
    if (stage < 2) continue;
    for (const h of [0.54, 0.95])
      strip(out, 'metal', guardRun, h, h + 0.038, c - 0.027, c + 0.027, tint.guard, profile);
    for (const d of row(1.25, west.guardLength - 0.028, 6))
      strip(out, 'metal', [d - 0.028, d + 0.028], 0.14, 1.01, c - 0.027, c + 0.027, tint.guard, {
        at,
        bottom: false,
      });
  }
}

function portal(out, stage) {
  const west = span - 0.018,
    east = span + 8;
  const radius = 1.66,
    spring = 3.59,
    outer = 2.19,
    crownRadius = 2.32,
    floor = -0.28;
  const round = (offset, r) => Math.sqrt(Math.max(0, r * r - offset * offset));
  const crown = (offset) => spring + round(offset, crownRadius) + 0.23;
  const divisions = [-outer, ...row(-radius, radius, [6, 10, 14, 18][stage]), outer];
  for (let i = 1; i < divisions.length; i++) {
    const a = divisions[i - 1],
      z = divisions[i];
    const bore = a >= -radius && z <= radius;
    const ya = bore ? spring + round(a, radius) : floor;
    const yb = bore ? spring + round(z, radius) : floor;
    const ta = crown(a),
      tb = crown(z);
    const face = (s) => [point(s, ya, a), point(s, yb, z), point(s, tb, z), point(s, ta, a)];
    quad4(out, 'masonry', ...face(west), tint.masonry);
    quad4(out, 'masonry', ...face(east).toReversed(), tint.dark);
    quad4(
      out,
      'masonry',
      point(west, tb, z),
      point(east, tb, z),
      point(east, ta, a),
      point(west, ta, a),
      tint.dark,
    );
    quad4(
      out,
      'arch',
      point(west, ya, a),
      point(east, ya, a),
      point(east, yb, z),
      point(west, yb, z),
      tint.lining,
    );
  }
  sides(
    out,
    'masonry',
    west,
    east,
    floor,
    floor,
    crown(outer),
    crown(outer),
    -outer,
    outer,
    tint.masonry,
  );
  sides(out, 'arch', west, east, floor, floor, spring, spring, radius, -radius, tint.lining);
  if (!stage) return;
  const ring = row(0, Math.PI, 14);
  const p = (a, r) => point(west - 0.035, spring + r * Math.sin(a), r * Math.cos(a));
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    quad4(
      out,
      'arch',
      p(b, radius),
      p(a, radius),
      p(a, radius + 0.36),
      p(b, radius + 0.36),
      tint.arch,
    );
  }
}

// The rock face follows the mapped cliff, OpenStreetMap way 919386241. Its height follows swissALTI3D
// (site-controls.json, cliffHeights); its relief is drawn after daylight photographs. It is one closed body: front, two sides, top and a plain
// back inside the hill. The mouth of the tunnel stays open.
const CLIFF = [
  [-34, -7.1],
  [-28.43, -5.66],
  [-1.01, 2.36],
  [4.51, 3.08],
  [17.03, 6.94],
  [32, 9.1],
];
const rockColors = ['b7b8b0', 'c4c0b3', 'b9bbb5', 'aeb3ae', 'bebdb4'].map(rgb);
/** A repeatable number from -1 to 1 for each corner of the rock. */
function rough(i, j, k) {
  const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  return 2 * (v - Math.floor(v)) - 1;
}
function cliffConnection(out, stage) {
  const fine = stage > 1;
  const across = fine
    ? [-34, -29.5, -24, -18, -12, -6.5, -2.4, -1.66, -0.83, 0, 0.83, 1.66, 2.4, 7, 12.5, 18, 23, 28, 32]
    : [-34, -24, -12, -2.4, -1.66, 1.66, 2.4, 13, 24, 32];
  const levels = fine
    ? [-67, -50, -37, -26, -18, -11, -5, -0.28, 3.59, 6.2, 11, 16.5, 22, 28]
    : [-67, -32, -13, -0.28, 3.59, 6.2, 16, 28];
  const line = (offset) => {
    let i = 1;
    while (i < CLIFF.length - 1 && offset > CLIFF[i][0]) i++;
    const [[a, d], [b, e]] = [CLIFF[i - 1], CLIFF[i]];
    // Both ends turn back into the hill.
    return d + ((e - d) * (offset - a)) / (b - a) + 10 * Math.max(0, (Math.abs(offset) - 15) / 18) ** 2;
  };
  // Heights of the hill at the face (1) and at the back of the rock (2).
  const survey = (offset, column) => {
    const rows = plan.cliffHeights.stations;
    let i = 1;
    while (i < rows.length - 1 && offset > rows[i][0]) i++;
    const [a, b] = [rows[i - 1], rows[i]];
    return a[column] + ((b[column] - a[column]) * (offset - a[0])) / (b[0] - a[0]);
  };
  const crest = (offset) => survey(offset, 1);
  const height = (offset, y) => (y <= 11 ? y : 11 + ((y - 11) / 17) * (crest(offset) - 11));
  const lean = (y) => (y > 6.2 ? (y - 6.2) * 0.2 : (Math.min(0, y + 5)) * 0.07);
  const mouth = (offset, y) => Math.abs(offset) < 2.41 && y > -1 && y < 7;
  const front = (i, j) => {
    const [offset, y] = [across[i], levels[j]];
    if (mouth(offset, y)) return point(span + 2.38, y, offset);
    // Corners move by less than a third of the way to their neighbours, so no face folds over.
    const room = Math.min(offset - (across[i - 1] ?? offset), (across[i + 1] ?? offset) - offset);
    const u = offset + rough(i, j, 1) * Math.min(1.6, room * 0.3);
    const low = y > 11 ? Math.min(1, (crest(offset) - 11) / 17) : 1;
    const lift = j > 0 && !(y > -1 && y < 7) ? rough(i, j, 2) * (fine ? 1.3 : 2) * low : 0;
    const relief = rough(Math.abs(offset) < 2.41 ? 6 : i, j, 3) * 1.15 * Math.max(0.3, low);
    return point(
      span + line(offset) + lean(y) + relief,
      height(offset, y) + lift * (Math.abs(offset) < 2.41 ? 0.4 : 1),
      u,
    );
  };
  const last = across.length - 1;
  const top = levels.length - 1;
  const depth = 20;
  const back = (i, j) =>
    point(span + Math.max(line(across[i]) + 6, depth), j ? survey(across[i], 2) : -67, across[i] * 0.94);
  const side = (i, j, t) => {
    const [a, b, c] = [front(i, j), back(i, 0), back(i, 1)];
    const up = (a[1] - front(i, 0)[1]) / (front(i, top)[1] - front(i, 0)[1]);
    const rear = b.map((v, k) => v + (c[k] - v) * up);
    const swell = Math.sin(Math.PI * t) * (2.6 + rough(i, j, 4) * 0.8) * Math.sign(across[i]);
    const [p, q] = [point(span, 0, 0), point(span, 0, swell)];
    return a.map((v, k) => v + (rear[k] - v) * t + q[k] - p[k]);
  };
  // The hole in the rock ends inside the masonry of the lining, so none of it shows in the vault.
  const opening = (offset) => {
    if (!fine) return 1.84;
    if (offset === 0) return 1.96;
    return Math.abs(offset) < 1 ? 1.8 : 0.6;
  };
  const color = (i, j) => rockColors[(i * 3 + j * 2) % rockColors.length];
  for (let j = 1; j <= top; j++)
    for (let i = 1; i <= last; i++) {
      const [a, b, lo, hi] = [across[i - 1], across[i], levels[j - 1], levels[j]];
      const bore = a >= -1.66 && b <= 1.66;
      if (bore && lo >= -0.28 && hi <= 3.59) continue;
      const lower = (k) =>
        bore && lo === 3.59
          ? point(span + 2.38, 3.59 + opening(across[k]), across[k])
          : front(k, j - 1);
      quad4(out, 'rock', lower(i - 1), lower(i), front(i, j), front(i - 1, j), color(i, j));
    }
  for (let i = 1; i <= last; i++) {
    quad4(out, 'rock', front(i - 1, top), front(i, top), back(i, 1), back(i - 1, 1), color(i, 1));
    quad4(out, 'rock', back(i, 0), back(i - 1, 0), back(i - 1, 1), back(i, 1), rockColors[3]);
  }
  const cuts = fine ? [0, 0.35, 0.7, 1] : [0, 1];
  for (const i of [0, last])
    for (let j = 1; j <= top; j++)
      for (let k = 1; k < cuts.length; k++) {
        const at = (row, t) => (t === 0 ? front(i, row) : side(i, row, t));
        const q = [at(j - 1, cuts[k - 1]), at(j - 1, cuts[k]), at(j, cuts[k]), at(j, cuts[k - 1])];
        quad4(out, 'rock', ...(i ? q : q.toReversed()), color(k + j, j));
      }
  // The side swells out past the straight edge of the top, so the top follows it there.
  for (const i of fine ? [0, last] : []) {
    const [a, b, c, d] = [front(i, top), side(i, top, cuts[1]), side(i, top, cuts[2]), back(i, 1)];
    quad4(out, 'rock', ...(i ? [a, b, c, d] : [d, c, b, a]), color(i, 1));
  }
}

function build(out, stage) {
  masonry(out, stage);
  track(out, stage);
  westernApproach(out, stage);
  portal(out, stage);
  cliffConnection(out, stage);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['ballast', 'rock'], grade: -13, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['ballast', 'rock'], grade: -13 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['ballast', 'rock'], grade: -13 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['ballast', 'rock'], grade: -13 });
export const buildMaster = buildCloseup;
