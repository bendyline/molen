/**
 * The SM Mall of Asia Arena: a silver tube of eye-shaped section on a slanted glass plinth.
 * Sizes in metres; y = 0 is the street. The eye was fitted to an open photograph, see
 * reference-rights/open-review.md.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue-gray arena glazing',
    roughness: 0.3,
    metallic: 0.2,
  },
};
const rim = rgb('dcdad0');
const shell = rgb('c3c6c3');
const reveal = rgb('8d9194');
const panel = rgb('cfd0ca');
const concrete = rgb('b9b7ad');
const stone = rgb('a8a7a2');
const dark = rgb('262d31');
const screen = rgb('24211f');
const screenLine = rgb('3a3532');
const hedge = rgb('4f6b3a');
const lineDark = rgb('4c5c66');
const lineLight = rgb('b9c6cc');
const upperPane = ['869cab', '8fa5b3', '7f96a6', '93a8b5'].map(rgb);
const lowerPane = ['43586a', '4b6273', '3b4f5e', '516878'].map(rgb);

/** The eye: half width, half length, height of its corners, rise of the lids, depth of the frame. */
const eye = { half: 56.85, end: 75.8, corner: 26, up: 14.8, down: 15.2, depth: 4 };
const lids = { up: 1.3, down: 1.1 };
const arch = (x) => Math.pow(Math.max(0, 1 - (x / eye.half) ** 2), 0.95);
const upper = (x) => eye.corner + eye.up * arch(x);
const lower = (x) => eye.corner - eye.down * arch(x);
/** Where the inner edges of the two lids meet. */
const innerHalf = 54.7;
/** The plinth: inner edge of its corner piers at the band and under the eye, and its sill. */
const plinth = { low: 51.2, high: 45.9, pier: 2.2, sill: 4.3, top: 21.3, z: 75.2, lean: 0.24 };
const pierAt = (y) =>
  plinth.low + ((plinth.high - plinth.low) * (y - plinth.sill)) / (plinth.top - plinth.sill);
const plinthZ = (y) => plinth.z - plinth.lean * (y - plinth.sill);
/** The mapped canopy and the stairs under it. */
const canopy = { x0: -24.5, x1: 32.3, low: 6.9, high: 7.8, edge: 81 };
const floor = 1.2;

/** A flat face that looks the way `toward` says, whatever order its corners come in. */
function plate(out, slot, points, color, toward) {
  const n = normalFor(points[0], points[1], points[2]);
  const facing = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] >= 0;
  const p = facing ? points : points.toReversed();
  const normal = facing ? n : n.map((v) => -v);
  if (p.length === 4) quad(out, slot, p, normal, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/** Crosswise stations, closer together toward the corners of the eye. */
function stations(half, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = (2 * i) / count - 1;
    return half * (0.55 * t + 0.45 * Math.sin((t * Math.PI) / 2));
  });
}

function tube(out, detail) {
  const inner = stations(innerHalf, [10, 16, 26, 40][detail]);
  const xs = [-eye.half, ...inner, eye.half];
  const { end } = eye;
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]];
    const strip = (f, z0, z1) => [
      [a, f(a), z0],
      [b, f(b), z0],
      [b, f(b), z1],
      [a, f(a), z1],
    ];
    plate(out, 'roof', strip(upper, -end, end), shell, [0, 1, 0]);
    if (Math.max(Math.abs(a), Math.abs(b)) > plinth.high - 1)
      plate(out, 'metal', strip(lower, -end, end), shell, [0, -1, 0]);
    else
      for (const s of [-1, 1])
        plate(out, 'metal', strip(lower, s * (end - 7), s * end), shell, [0, -1, 0]);
  }
  const top = (x) => (Math.abs(x) > innerHalf - 0.01 ? eye.corner : upper(x) - lids.up);
  const bottom = (x) => (Math.abs(x) > innerHalf - 0.01 ? eye.corner : lower(x) + lids.down);
  for (const s of [-1, 1]) {
    const front = [0, 0, s];
    const at = (x, y, z = end) => [x, y, s * z];
    for (const e of [-1, 1]) {
      const [tip, x] = [e * eye.half, e * innerHalf];
      plate(out, 'metal', [at(tip, eye.corner), at(x, eye.corner), at(x, upper(x))], rim, front);
      plate(out, 'metal', [at(tip, eye.corner), at(x, eye.corner), at(x, lower(x))], rim, front);
    }
    for (let i = 1; i < inner.length; i++) {
      const [a, b] = [inner[i - 1], inner[i]];
      const lid = (f, g) => [at(a, f(a)), at(b, f(b)), at(b, g(b)), at(a, g(a))];
      plate(out, 'metal', lid(upper, top), rim, front);
      plate(out, 'metal', lid(lower, bottom), rim, front);
      const glassZ = end - eye.depth;
      const sill = (f) => [at(a, f(a)), at(b, f(b)), at(b, f(b), glassZ), at(a, f(a), glassZ)];
      plate(out, 'metal', sill(top), reveal, [0, -1, 0]);
      plate(out, 'metal', sill(bottom), panel, [0, 1, 0]);
    }
    pupil(out, detail, s, top, bottom);
  }
}

/** The glass wall inside the eye; the Marina end carries the outdoor screen. */
function pupil(out, detail, s, top, bottom) {
  const z = eye.end - eye.depth;
  const front = [0, 0, s];
  const at = (x, y, off = 0) => [x, y, s * (z + off)];
  const columns = [10, 16, 28, 56][detail];
  const xs = Array.from({ length: columns + 1 }, (_, i) => innerHalf * ((2 * i) / columns - 1));
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]];
    const tone = upperPane[(i * 5 + (i >> 2)) % upperPane.length];
    const points = [at(a, bottom(a)), at(b, bottom(b)), at(b, top(b)), at(a, top(a))];
    if (i === 1) plate(out, 'glass', points.slice(0, 3), tone, front);
    else if (i === xs.length - 1)
      plate(out, 'glass', [points[0], points[1], points[3]], tone, front);
    else plate(out, 'glass', points, tone, front);
    if (detail < 2 || i === xs.length - 1) continue;
    const w = detail === 3 ? 0.05 : 0.08;
    plate(
      out,
      'metal',
      [at(b - w, bottom(b), 0.05), at(b + w, bottom(b), 0.05), at(b + w, top(b), 0.05)].concat([
        at(b - w, top(b), 0.05),
      ]),
      lineDark,
      front,
    );
  }
  if (detail >= 2) {
    const rows = detail === 3 ? 20 : 10;
    for (let k = 1; k < rows; k++) {
      const y = 12.4 + (27.2 * k) / rows;
      const reach = crossing(y, top, bottom);
      if (reach < 3) continue;
      const w = detail === 3 ? 0.05 : 0.08;
      plate(
        out,
        'metal',
        [at(-reach, y - w, 0.09), at(reach, y - w, 0.09), at(reach, y + w, 0.09)].concat([
          at(-reach, y + w, 0.09),
        ]),
        lineLight,
        front,
      );
    }
  }
  if (s < 0 || !detail) return;
  box(out, 'glass', [-21.5, 15.6, z + 0.12], [16.3, 36.3, z + 0.6], screen);
  if (detail < 2) return;
  for (let k = 1; k < 13; k++) {
    const y = 15.6 + (20.7 * k) / 13;
    const points = [
      at(-21.4, y - 0.07, 0.64),
      at(16.2, y - 0.07, 0.64),
      at(16.2, y + 0.07, 0.64),
      at(-21.4, y + 0.07, 0.64),
    ];
    plate(out, 'metal', points, screenLine, front);
  }
}

/** Half the width of the glass inside the eye at height y. */
function crossing(y, top, bottom) {
  let [lo, hi] = [0, innerHalf];
  if (y > top(0) || y < bottom(0)) return 0;
  for (let i = 0; i < 40; i++) {
    const x = (lo + hi) / 2;
    if (y < top(x) && y > bottom(x)) lo = x;
    else hi = x;
  }
  return lo;
}

/** The leaning glass under the eye, between two pale corner piers, and the metal side walls. */
function lowerWall(out, detail, s) {
  const front = [0, 0, s];
  const at = (x, y, off = 0) => [x, y, s * (plinthZ(y) + off)];
  const { sill, low, high, pier } = plinth;
  const steps = [6, 10, 18, 36][detail];
  const middle = Array.from({ length: steps + 1 }, (_, i) => high * ((2 * i) / steps - 1));
  const xs = [-low, ...middle, low];
  const under = (x) => (Math.abs(x) > high + 0.01 ? sill : lower(x) + 0.5);
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]];
    const tone = lowerPane[(i * 3 + (i >> 1)) % lowerPane.length];
    const points = [at(a, sill), at(b, sill), at(b, under(b)), at(a, under(a))];
    if (i === 1) plate(out, 'glass', points.slice(0, 3), tone, front);
    else if (i === xs.length - 1)
      plate(out, 'glass', [points[0], points[1], points[3]], tone, front);
    else plate(out, 'glass', points, tone, front);
    if (detail < 2 || i === xs.length - 1) continue;
    const w = detail === 3 ? 0.05 : 0.08;
    const line = [at(b - w, sill, 0.05), at(b + w, sill, 0.05)];
    line.push(at(b + w, under(b), 0.05), at(b - w, under(b), 0.05));
    plate(out, 'metal', line, lineDark, front);
  }
  const rows = [0, 0, 5, 10][detail];
  for (let k = 1; k < rows; k++) {
    const y = sill + (15.8 * k) / rows;
    const inside = lower(0) < y ? eye.half * Math.sqrt(1 - ((eye.corner - y) / eye.down) ** 1.0526) : 0;
    const w = 0.05;
    for (const e of [-1, 1]) {
      const [x0, x1] = [e * inside, e * pierAt(y)];
      if (Math.abs(x1) - Math.abs(x0) < 0.5) continue;
      const points = [at(x0, y - w, 0.09), at(x1, y - w, 0.09), at(x1, y + w, 0.09)];
      plate(out, 'metal', [...points, at(x0, y + w, 0.09)], lineLight, front);
    }
  }
  const crown = plinth.top + 0.3;
  for (const e of [-1, 1]) {
    const [x0, x1] = [e * low, e * pierAt(crown)];
    const outerX = [x0 + e * pier, x1 + e * pier];
    const face = [at(x0, sill, 0.3), at(outerX[0], sill, 0.3), at(outerX[1], crown, 0.3)];
    plate(out, 'metal', [...face, at(x1, crown, 0.3)], panel, front);
    const inward = [at(x0, sill, 0.3), at(x0, sill, -0.1), at(x1, crown, -0.1), at(x1, crown, 0.3)];
    plate(out, 'metal', inward, reveal, [-e, 0, 0]);
  }
}

function sideWalls(out, detail) {
  const { sill, low, pier } = plinth;
  const crown = plinth.top + 0.3;
  const [w0, w1] = [low + pier, pierAt(crown) + pier];
  const [z0, z1] = [plinthZ(sill) + 0.3, plinthZ(crown) + 0.3];
  for (const e of [-1, 1]) {
    const at = (y, z, off = 0) => {
      const t = (y - sill) / (crown - sill);
      return [e * (w0 + (w1 - w0) * t + off), y, z];
    };
    plate(out, 'metal', [at(sill, -z0), at(sill, z0), at(crown, z1), at(crown, -z1)], panel, [
      e,
      0,
      0,
    ]);
    if (detail < 2) continue;
    for (let k = -9; k <= 9; k++) {
      const z = k * 7.4;
      const w = 0.06;
      const points = [at(sill, z - w, 0.05), at(sill, z + w, 0.05)];
      points.push(at(crown, z + w, 0.05), at(crown, z - w, 0.05));
      plate(out, 'metal', points, reveal, [e, 0, 0]);
    }
  }
}

/** The rounded silver band at the foot of the glass, and the slab it edges. */
function band(out, detail) {
  const ring = (d, y) => [
    [-53.6 - d, y, 75.5 + d],
    [53.6 + d, y, 75.5 + d],
    [53.6 + d, y, -75.5 - d],
    [-53.6 - d, y, -75.5 - d],
  ];
  const profile = detail
    ? [
        [0, 3.4],
        [0.8, 3.45],
        [1.15, 3.85],
        [0.8, 4.25],
        [-0.4, 4.32],
      ]
    : [
        [1, 3.4],
        [1, 4.3],
        [-0.4, 4.32],
      ];
  const rings = profile.map(([d, y]) => ring(d, y));
  const outward = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 0, -1],
    [-1, 0, 0],
  ];
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      const [n, m] = [outward[i], (profile[j - 1][0] + profile[j][0]) / 2];
      const rise = j === rings.length - 1 ? 2 : j === 1 && detail ? -2 : 0;
      const points = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
      plate(out, 'metal', points, m > 0.9 ? rim : panel, [n[0], rise, n[2]]);
    }
  plate(out, 'metal', rings[0], reveal, [0, -1, 0]);
}

/** Recessed ground floor. Pacific Drive passes under the +X side, between the wall and columns. */
function ground(out, detail) {
  box(out, 'wall', [-51.7, -5.2, -73.6], [42.4, 3.42, 73.6], concrete);
  for (const s of [-1, 1]) {
    const z = s * 73.6;
    const glass = [
      [canopy.x0, floor, z + s * 0.06],
      [canopy.x1, floor, z + s * 0.06],
      [canopy.x1, 3.42, z + s * 0.06],
      [canopy.x0, 3.42, z + s * 0.06],
    ];
    plate(out, 'glass', glass, dark, [0, 0, s]);
    if (detail < 2) continue;
    for (let x = canopy.x0 + 2.84; x < canopy.x1 - 1; x += 2.84) {
      const [a, b] = [z, z + s * 0.16].sort((p, q) => p - q);
      box(out, 'metal', [x - 0.06, floor, a], [x + 0.06, 3.42, b], shell);
    }
  }
  if (!detail) return;
  for (let k = 0; k < 10; k++) {
    const z = -67.5 + 15 * k;
    column(out, detail, 52.3, z, 0.6, -2.4, 3.42, concrete);
  }
}

function column(out, detail, x, z, radius, lo, hi, color) {
  const n = [4, 6, 10, 16][detail];
  const at = (i, y) => {
    const a = (i * 2 * Math.PI) / n;
    return [x + radius * Math.sin(a), y, z + radius * Math.cos(a)];
  };
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / n;
    const points = [at(i, lo), at(i + 1, lo), at(i + 1, hi), at(i, hi)];
    plate(out, 'wall', points, color, [Math.sin(a), 0, Math.cos(a)]);
  }
}

/** Stairs, planters and the white girder canopy in front of each eye. */
function arrival(out, detail, s) {
  const { x0, x1, low, high, edge } = canopy;
  const slab = (slot, a, b, color) => {
    const [z0, z1] = [s * a[2], s * b[2]].sort((p, q) => p - q);
    box(out, slot, [a[0], a[1], z0], [b[0], b[1], z1], color);
  };
  const [top, toe] = [81.2, 84];
  slab('granite', [-51.7, -4.6, 73.6], [42.4, floor, 76.6], stone);
  slab('granite', [x0, -4.6, 76.6], [x1, floor, top], stone);
  const risers = [1, 4, 8, 8][detail];
  for (let i = 1; i < risers; i++) {
    const z = top + ((toe - top) * i) / (risers - 1);
    const z0 = top + ((toe - top) * (i - 1)) / (risers - 1);
    slab('granite', [x0, -4.6, z0], [x1, floor - (floor * i) / risers, z], stone);
  }
  for (const [a, b] of [
    [-51.7, x0],
    [x1, 42.4],
  ]) {
    slab('granite', [a, -4.6, 76.6], [b, 1.45, 82.6], concrete);
    if (detail) slab('wall', [a + 0.5, 1.45, 77.1], [b - 0.5, 2.25, 82.1], hedge);
  }
  if (!detail) {
    slab('metal', [x0, low, 74.2], [x1, high, edge], rim);
    return;
  }
  slab('metal', [x0, low + 0.45, 74.2], [x1, high, edge], rim);
  slab('metal', [x0, low, edge - 0.6], [x1, low + 0.45, edge], rim);
  const beams = detail === 1 ? 4 : 12;
  for (let i = 0; i <= beams; i++) {
    const x = x0 + 0.25 + ((x1 - x0 - 0.5) * i) / beams;
    slab('metal', [x - 0.2, low, 74.6], [x + 0.2, low + 0.45, edge - 0.6], panel);
  }
  for (const x of [-20.5, -8.3, 3.9, 16.1, 28.3])
    column(out, detail, x, s * 79.6, 0.8, floor, low, panel);
}

/** Doors where the two bridges from the neighboring mall building meet the +X wall. */
function bridgeDoors(out) {
  for (const [z, y] of [
    [63.2, 5.35],
    [-66.7, 4.9],
  ]) {
    box(out, 'metal', [51.4, y - 0.32, z - 3.1], [56, y, z + 3.1], panel);
    box(out, 'metal', [51, y, z - 3.1], [54, y + 3.3, z + 3.1], rim);
    box(out, 'glass', [53.9, y, z - 2.5], [54.08, y + 2.8, z + 2.5], dark);
  }
}

function buildArena(out, detail) {
  tube(out, detail);
  for (const s of [-1, 1]) {
    lowerWall(out, detail, s);
    arrival(out, detail, s);
  }
  sideWalls(out, detail);
  band(out, detail);
  ground(out, detail);
  if (detail) bridgeDoors(out);
}

export const buildSkyline = layered((out) => buildArena(out, 0));
export const buildDistrict = layered((out) => buildArena(out, 1));
export const buildStreet = layered((out) => buildArena(out, 2));
export const buildCloseup = layered((out) => buildArena(out, 3));
