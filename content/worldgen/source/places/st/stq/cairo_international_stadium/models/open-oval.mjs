/** Open athletics bowl with track, stepped terraces, localized stand cover and approach paths. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  pale: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  cover: { graph: 'metal_painted', slot: 'roof', metallic: 0.19, roughness: 0.67 },
  field: {
    localRef: 'palette:#ffffff',
    name: 'pitch and apron',
    slot: 'roof',
    metallic: 0,
    roughness: 0.94,
  },
  seats: {
    localRef: 'palette:#ffffff',
    name: 'stadium terrace colors',
    slot: 'wall',
    metallic: 0,
    roughness: 0.81,
  },
  track: {
    localRef: 'palette:#ffffff',
    name: 'red running track',
    slot: 'trim',
    metallic: 0,
    roughness: 0.9,
  },
};
const tau = 2 * Math.PI;
const concrete = [0.57, 0.55, 0.5];
const sandy = [0.64, 0.59, 0.5];
const blue = [0.16, 0.29, 0.47];
const orange = [0.68, 0.34, 0.16];
const fascia = [0.08, 0.13, 0.29];
const glazing = [0.5, 0.58, 0.62];
const shade = [0.25, 0.3, 0.31];
const chalk = [0.82, 0.83, 0.75];
const turf = [0.13, 0.34, 0.16];
const track = [0.43, 0.16, 0.113];
const tint = (color, value) => color.map((v) => v * value);
// The mapped pitch (way 44637021) and the mapped inner edge of the stands (way 44636990).
const PITCH = { x: 5.3, z: -0.4, turn: 0.037 };
const WELL = { x: 2.7, z: -0.9, width: 59, depth: 91.7 };
/** From the pitch's own axes to the model's. */
function onPitch([x, y, z]) {
  const c = Math.cos(PITCH.turn),
    s = Math.sin(PITCH.turn);
  return [PITCH.x + x * c + z * s, y, PITCH.z - x * s + z * c];
}
function oval(angle, width, depth, y) {
  return onPitch([width * Math.cos(angle), y, depth * Math.sin(angle)]);
}
const perimeter = [
  [-114.0, -52.0],
  [-116.6, -31.4],
  [-117.6, -14.1],
  [-117.8, 3.2],
  [-117.0, 20.5],
  [-115.4, 37.7],
  [-111.6, 62.8],
  [-103.5, 85.3],
  [-90.7, 102.8],
  [-74.5, 116.9],
  [-55.8, 127.3],
  [-37.0, 134.5],
  [-16.5, 136.9],
  [11.1, 134.8],
  [21.3, 135.1],
  [44.2, 126.4],
  [65.8, 111.5],
  [81.2, 93.4],
  [92.6, 71.1],
  [100.1, 42.3],
  [102.7, 10.0],
  [102.3, -8.1],
  [100.5, -28.3],
  [93.8, -59.0],
  [82.8, -84.7],
  [62.8, -108.0],
  [40.9, -122.7],
  [13.2, -131.4],
  [-24.3, -130.9],
  [-43.9, -127.2],
  [-62.7, -119.3],
  [-80.1, -107.1],
  [-96.0, -91.3],
  [-108.4, -72.4],
];

export function stadiumSection(angle) {
  const x = Math.cos(angle);
  const z = Math.sin(angle);
  // Where the ray from the origin meets the ellipse of the well.
  const w = WELL.width ** 2,
    d = WELL.depth ** 2;
  const a = (x * x) / w + (z * z) / d,
    b = (x * WELL.x) / w + (z * WELL.z) / d,
    c = WELL.x ** 2 / w + WELL.z ** 2 / d - 1;
  const inner = (b + Math.sqrt(b * b - a * c)) / a;
  for (let i = 0; i < perimeter.length; i++) {
    const [px, pz] = perimeter[i];
    const [qx, qz] = perimeter[(i + 1) % perimeter.length];
    const cross = x * (qz - pz) - z * (qx - px);
    if (Math.abs(cross) < 1e-9) continue;
    const span = (px * qz - pz * qx) / cross;
    const along = (px * z - pz * x) / cross;
    if (span > 0 && along >= -1e-8 && along <= 1 + 1e-8) {
      const west = Math.pow(Math.max(0, -x), 7);
      return { x, z, inner, outer: span, height: 22.25 + 7.55 * west };
    }
  }
  throw new Error('Cairo stadium ray does not intersect the bowl');
}

function seatPoint({ x, z, inner, outer }, fraction, y) {
  const r = inner + (outer - inner - 3.2) * fraction;
  return [x * r, y, z * r];
}
function panel(out, slot, points, toward, color) {
  const n = normalFor(...points.slice(0, 3));
  const face =
    n.reduce((sum, x, i) => sum + x * toward[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
}
function trackPoints(divisions, radius, y) {
  const row = [];
  for (const side of [0, 1]) {
    for (let i = 0; i <= divisions; i++) {
      const theta = side * Math.PI + (i * Math.PI) / divisions;
      row.push(
        onPitch([radius * Math.cos(theta), y, radius * Math.sin(theta) + (side ? -42.2 : 42.2)]),
      );
    }
  }
  return row;
}
function racetrack(out, count, lanes) {
  const inner = trackPoints(count, 36.5, 0.1);
  const outer = trackPoints(count, 46.3, 0.1);
  const apron = Array.from({ length: count * 2 }, (_, i) =>
    [
      WELL.x + WELL.width * Math.cos((-i * tau) / (count * 2)),
      0.06,
      WELL.z + WELL.depth * Math.sin((-i * tau) / (count * 2)),
    ],
  );
  const uv = ([x, , z]) => [x / 70, z / 150];
  out.addConvexPolygon('slab', 'palette:#ffffff', apron, [0, 1, 0], uv, sandy);
  out.addConvexPolygon('field', 'palette:#ffffff', inner.reverse(), [0, 1, 0], uv, turf);
  inner.reverse();
  const join = (a, b, color) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      panel(out, 'track', [a[i], a[j], b[j], b[i]], [0, 1, 0], color);
    }
  };
  join(inner, outer, track);
  if (lanes) {
    for (let i = 0; i <= 8; i++) {
      const r = 36.55 + i * 1.215;
      join(trackPoints(count, r, 0.14), trackPoints(count, r + 0.055, 0.14), chalk);
    }
  }
  const line = (x0, z0, x1, z1) =>
    panel(
      out,
      'field',
      [
        [x0, 0.175, z0],
        [x1, 0.175, z0],
        [x1, 0.175, z1],
        [x0, 0.175, z1],
      ].map(onPitch),
      [0, 1, 0],
      chalk,
    );
  for (let i = 0; i < 10; i++) {
    panel(
      out,
      'field',
      [
        [-34, 0.14, i * 10.5 - 52.5],
        [-34, 0.14, (i + 1) * 10.5 - 52.5],
        [34, 0.14, (i + 1) * 10.5 - 52.5],
        [34, 0.14, i * 10.5 - 52.5],
      ].map(onPitch),
      [0, 1, 0],
      tint(turf, i % 2 ? 1.15 : 1),
    );
  }
  line(-34, -52.5, -33.85, 52.5);
  line(33.85, -52.5, 34, 52.5);
  line(-34, -52.5, 34, -52.36);
  line(-34, 52.36, 34, 52.5);
  line(-34, -0.07, 34, 0.07);
  for (const sign of [-1, 1]) {
    const z0 = sign > 0 ? 36 : -52.5,
      z1 = sign > 0 ? 52.5 : -36;
    line(-20.15, z0, -20, z1);
    line(20, z0, 20.15, z1);
    const z = sign * 36;
    line(-20.15, z - 0.07, 20.15, z + 0.07);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24,
      b = ((i + 1) * tau) / 24;
    panel(
      out,
      'field',
      [
        oval(a, 9.15, 9.15, 0.175),
        oval(b, 9.15, 9.15, 0.175),
        oval(b, 9.02, 9.02, 0.175),
        oval(a, 9.02, 9.02, 0.175),
      ],
      [0, 1, 0],
      chalk,
    );
  }
}
const entranceWing = [
  [-139.7, -28.6],
  [-129.65, -28.1],
  [-124.25, -54.7],
  [-114.1, -52.0],
  [-117.7, -14.1],
  [-117.8, 3.1],
  [-117.0, 20.5],
  [-115.4, 37.7],
  [-111.7, 62.8],
  [-122.1, 64.4],
  [-125.5, 45.6],
  [-138.3, 47.5],
  [-134.9, 33.3],
  [-133.5, 17.9],
  [-133.4, 6.7],
];

function westEntrance(out, details) {
  prism(out, 'slab', entranceWing, 1.3, 7.35, concrete);
  prism(out, 'cover', entranceWing, 7.34, 29.7, shade);
  prism(out, 'slab', entranceWing, 29.69, 30.2, sandy);
  if (!details) return;
  for (const [a, b] of [
    [entranceWing[0], entranceWing.at(-1)],
    [entranceWing.at(-1), entranceWing[13]],
    [entranceWing[13], entranceWing[12]],
    [entranceWing[12], entranceWing[11]],
  ]) {
    const normal = [-1, 0, 0];
    const at = (t, y) => [a[0] + t * (b[0] - a[0]) - 0.07, y, a[1] + t * (b[1] - a[1])];
    for (let i = 0; i < 7; i++) {
      const t = i / 7;
      panel(
        out,
        'pale',
        [at(t, 7.55), at(t + 0.024, 7.55), at(t + 0.024, 28.9), at(t, 28.9)],
        normal,
        tint(sandy, 0.88),
      );
    }
  }
}

function bowl(out, segments, terraces, lanes, details) {
  racetrack(out, Math.floor(segments / 2), lanes);
  const stepped = terraces > 7;
  for (let i = 0; i < segments; i++) {
    const a = stadiumSection((i * tau) / segments);
    const b = stadiumSection(((i + 1) * tau) / segments);
    const dir = [a.x + b.x, 0, a.z + b.z];
    const aisle = i % Math.max(4, Math.round(segments / 16)) === 0;
    for (let step = 0; step < terraces; step++) {
      const t = step / terraces;
      const u = (step + 1) / terraces;
      const yA = 0.24 + a.height * t;
      const yB = 0.24 + b.height * t;
      const nextA = 0.24 + a.height * u;
      const nextB = 0.24 + b.height * u;
      const color = aisle ? concrete : tint(t > 0.56 ? blue : orange, 0.85 + 0.055 * (step % 3));
      const p = seatPoint(a, t, yA),
        q = seatPoint(b, t, yB);
      const r = seatPoint(b, u, stepped ? yB : nextB),
        s = seatPoint(a, u, stepped ? yA : nextA);
      panel(out, 'seats', [p, q, r, s], [0, 1, 0], color);
      if (stepped)
        panel(
          out,
          aisle ? 'pale' : 'seats',
          [s, r, seatPoint(b, u, nextB), seatPoint(a, u, nextA)],
          dir.map((v) => -v),
          tint(color, 0.84),
        );
    }
    // Dark blue parapet along the front of the upper tier.
    if (terraces > 3) {
      const foot = (4 / 7) * (terraces - 0.02);
      const low = (d) => 0.24 + (d.height * Math.floor(foot - 0.5)) / terraces;
      const top = (d) => 0.24 + (d.height * 4) / 7 + 1.05;
      const at = (d, y, back = 0) => {
        const [x, , z] = seatPoint(d, 4 / 7, 0);
        return [x + d.x * (back - 0.5), y, z + d.z * (back - 0.5)];
      };
      const inward = dir.map((v) => -v);
      panel(out, 'cover', [at(a, low(a)), at(b, low(b)), at(b, top(b)), at(a, top(a))], inward, fascia);
      panel(out, 'cover', [at(a, top(a)), at(b, top(b)), at(b, top(b), 0.4), at(a, top(a), 0.4)], [0, 1, 0], tint(fascia, 1.3));
      if (details)
        panel(out, 'cover', [at(a, low(a), 0.4), at(b, low(b), 0.4), at(b, top(b), 0.4), at(a, top(a), 0.4)], dir, fascia);
    }
    const deckA = 0.24 + a.height,
      deckB = 0.24 + b.height;
    const rim = (d, y, offset = 0) => [(d.outer - offset) * d.x, y, (d.outer - offset) * d.z];
    const outerA = rim(a, deckA),
      outerB = rim(b, deckB);
    panel(
      out,
      'slab',
      [seatPoint(a, 1, deckA), seatPoint(b, 1, deckB), outerB, outerA],
      [0, 1, 0],
      sandy,
    );
    panel(
      out,
      'pale',
      [rim(a, 0, 1.3), rim(b, 0, 1.3), outerB, outerA],
      dir,
      tint(concrete, 0.91 + 0.024 * (i % 4)),
    );
    panel(out, 'cover', [rim(a, deckA - 1.7), rim(b, deckB - 1.7), outerB, outerA], dir, sandy);
    if ((a.x + b.x) / 2 < -0.934) {
      const lowA = rim(a, 34.2, 7),
        lowB = rim(b, 34.2, 7);
      const roofA = rim(a, 36.25, 0.5),
        roofB = rim(b, 36.25, 0.5);
      const edgeA = rim(a, 35.05, 13.35),
        edgeB = rim(b, 35.05, 13.35);
      panel(out, 'cover', [roofA, roofB, edgeB, edgeA], [0, 1, 0], tint(sandy, 1.08));
      panel(
        out,
        'cover',
        [edgeA, edgeB, lowB, lowA],
        dir.map((v) => -v),
        shade,
      );
      if (details && i % 3 === 0)
        box(
          out,
          'slab',
          [lowA[0] - 0.27, deckA, lowA[2] - 0.27],
          [lowA[0] + 0.27, lowA[1], lowA[2] + 0.27],
          shade,
        );
    }
  }
  westEntrance(out, details);
  // Glazed screen with the long display on the east rim, and a score board over each curve.
  const wind = details ? 8 : terraces > 3 ? 4 : 2;
  for (let i = 0; i < wind; i++) {
    const [a, b] = [i, i + 1].map((k) => stadiumSection(-0.45 + (0.9 * k) / wind));
    const at = (d, y) => [(d.outer - 1.2) * d.x, y, (d.outer - 1.2) * d.z];
    for (const side of [-1, 1])
      panel(out, 'cover', [at(a, 22.4), at(b, 22.4), at(b, 28.6), at(a, 28.6)], [side, 0, 0], glazing);
  }
  box(out, 'cover', [98.4, 22.6, -15], [99.6, 29.8, 15], shade);
  for (const side of [-1, 1]) {
    const { z, outer } = stadiumSection((side * Math.PI) / 2);
    const [near, far] = [z * (outer - 4.4), z * (outer - 2)].sort((p, q) => p - q);
    box(out, 'cover', [-7, 21.4, near + 0.2], [7, 25.4, far - 0.2], fascia);
    box(out, 'cover', [-9, 25.35, near], [9, 34.4, far], shade);
  }
  if (terraces > 3) {
    // Flat-roofed gate through the lower tier on the east side.
    box(out, 'pale', [60.4, 0.1, -10], [73, 6.6, 10], tint(chalk, 0.86));
    box(out, 'cover', [60.33, 0.1, -7.6], [60.5, 5.2, 7.6], shade);
  }
  if (details) {
    // Light masts on blue feet, standing on the rim.
    for (const angle of [0.72, -0.72, Math.PI - 0.8, Math.PI + 0.8]) {
      const d = stadiumSection(angle);
      const [x, z] = [d.x * (d.outer - 2.3), d.z * (d.outer - 2.3)];
      box(out, 'cover', [x - 1.7, 0.2 + d.height, z - 1.7], [x + 1.7, 0.24 + d.height + 2.4, z + 1.7], fascia);
      box(out, 'cover', [x - 0.6, 0.2 + d.height, z - 0.6], [x + 0.6, 46.5, z + 0.6], shade);
      box(out, 'cover', [x - 2.5, 45.8, z - 0.9], [x + 2.5, 48.1, z + 0.9], shade);
    }
  }
}
export const buildSkyline = outward((out) => bowl(out, 28, 3, false, false));
export const buildDistrict = outward((out) => bowl(out, 52, 7, true, false));
export const buildMaster = outward((out) => bowl(out, 96, 14, true, true));
