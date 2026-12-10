/** Original convention-hall exterior at Pragati Maidan. Dimensions are in meters. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import ground from '../terrain-grid.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.76, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', name: 'warm white roof deck', roughness: 0.83, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'opaque blue-gray architectural glazing',
    roughness: 0.28,
    metallic: 0.24,
  },
};

const TINT = {
  red: rgb('a74e44'),
  lightRed: rgb('be6656'),
  darkRed: rgb('8e453c'),
  soffit: rgb('783c35'),
  cream: rgb('d9cab9'),
  stone: rgb('bba794'),
  gray: rgb('a39f95'),
  metal: rgb('878d8b'),
  glass: rgb('65808d'),
  glassLight: rgb('73929c'),
  glassDark: rgb('557580'),
  roof: rgb('e4dfd2'),
};
const TAU = 2 * Math.PI;
const lowTier = { x: -0.8, z: -3.8, rx: 48.5, rz: 65.5 };
const middleTier = { x: 0, z: -3.9, rx: 53.6, rz: 70.8 };
const upperTier = { x: 0.3, z: -1.2, rx: 59.0, rz: 76 };
const groundRing = { x: -0.8, z: -5.1, rx: 43.5, rz: 58.4 };
const serviceReturn = { x: 1.2, z: -63.3, rx: 52.9, rz: 46.3 };

function groundAt(x, z) {
  const [minX, minZ] = ground.origin;
  const u = (x - minX) / ground.stepMeters;
  const v = (z - minZ) / ground.stepMeters;
  const ix = Math.floor(u);
  const iz = Math.floor(v);
  const dx = u - ix;
  const dz = v - iz;
  const [width, height] = ground.size;
  if (ix < 0 || ix + 1 >= width || iz < 0 || iz + 1 >= height)
    throw new Error('Support point outside retained terrain sample field');
  const a = (col, row) =>
    ground.elevationsMeters[col + row * width] - ground.modelDatumElevationMeters;
  const near = a(ix, iz) * (1 - dx) + a(ix + 1, iz) * dx;
  const far = a(ix, iz + 1) * (1 - dx) + a(ix + 1, iz + 1) * dx;
  return near * (1 - dz) + far * dz;
}

function position(form, y, theta, inset = 0) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  // The western rim stays fuller on the surveyed arrival side.
  const bulge = 1 - 0.043 * c;
  return [form.x + (form.rx + inset) * c, y, form.z - (form.rz + inset) * bulge * s];
}

function ring(form, y, n, inset) {
  return Array.from({ length: n }, (_, i) => position(form, y, (TAU * i) / n, inset));
}

function solid(out, slot, form, lo, hi, n, tint) {
  loft(out, slot, [ring(form, lo, n), ring(form, hi, n)], tint);
}

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function ringStrip(out, slot, form, lo, hi, lowerInset, upperInset, n, tint) {
  const lower = ring(form, lo, n, lowerInset);
  const upper = ring(form, hi, n, upperInset);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    face(out, slot, [lower[i], lower[j], upper[j], upper[i]], tint);
  }
}

function glassBand(out, form, lo, hi, n, detail) {
  const lower = ring(form, lo, n, 0);
  const upper = ring(form, hi, n, 0);
  const clearTints = [TINT.glass, TINT.glassLight, TINT.glass, TINT.glassDark];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const points = [lower[i], lower[j], upper[j], upper[i]];
    const tint = detail ? clearTints[i % clearTints.length] : TINT.glass;
    face(out, 'glass', points, tint);
    if (!detail) continue;
    const normal = normalFor(...points.slice(0, 3));
    const mullion = position(form, lo, (TAU * i) / n, 0.13);
    const top = [mullion[0], hi, mullion[2]];
    beam(out, 'metal', mullion, top, detail === 3 ? 0.22 : 0.27, 0.09, TINT.metal);
    if (detail === 3) {
      const line = (a, b, shift) => a.map((p, j) => p + (b[j] - p) * shift + normal[j] * 0.045);
      const alpha = 0.61;
      face(
        out,
        'metal',
        [
          line(points[0], points[3], alpha),
          line(points[1], points[2], alpha),
          line(points[1], points[2], alpha + 0.014),
          line(points[0], points[3], alpha + 0.014),
        ],
        TINT.metal,
      );
    }
  }
}

function shellPoint(form, i, n, inset, y, rake) {
  const theta = (TAU * i) / n;
  return position(form, y + rake * Math.cos(theta), theta, inset);
}

function shell(out, form, n, courses) {
  const profiles = courses.map(({ inset, y, rake }) =>
    Array.from({ length: n }, (_, i) => shellPoint(form, i, n, inset, y, rake)),
  );
  for (let course = 1; course < profiles.length; course++) {
    const lower = profiles[course - 1];
    const upper = profiles[course];
    const { slot, tint } = courses[course];
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      face(out, slot, [lower[i], lower[next], upper[next], upper[i]], tint);
    }
  }
  for (const [edge, direction, slot, tint] of [
    [profiles[0], -1, 'stone', TINT.soffit],
    [profiles.at(-1), 1, 'roof', TINT.roof],
  ]) {
    const center = [form.x, edge.reduce((sum, p) => sum + p[1], 0) / n, form.z];
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const points =
        direction === 1 ? [center, edge[i], edge[next]] : [center, edge[next], edge[i]];
      out.addTriangle(
        slot,
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        tint,
      );
    }
  }
}

function lowerCanopies(out, detail) {
  // The shallow charcoal canopy sits ahead of the ground-level doors.
  const arrivalGrade = groundAt(0, 73.4) + 0.23;
  box(out, 'concrete', [-22, arrivalGrade - 3.0, 51], [22, arrivalGrade, 73.4], TINT.stone);
  box(out, 'concrete', [-12, arrivalGrade - 1.5, 73.3], [12, arrivalGrade, 75.7], TINT.cream);
  box(out, 'glass', [-22, arrivalGrade, 60], [22, 4.9, 73.4], TINT.glassDark);
  if (detail >= 2) {
    box(out, 'metal', [-5.2, arrivalGrade, 73.31], [5.2, arrivalGrade + 3.5, 73.74], TINT.metal);
    for (const x of [-3.85, -1.2, 1.45]) {
      box(
        out,
        'glass',
        [x, arrivalGrade, 73.72],
        [x + 2.35, arrivalGrade + 3.05, 73.79],
        TINT.glass,
      );
    }
  }
  box(out, 'stone', [-28, 4.1, 56], [28, 5.0, 78], TINT.darkRed);
  box(out, 'metal', [-29, 4.99, 55.5], [29, 5.25, 78.4], TINT.glassDark);
  for (const x of [-27, -12, 12, 27]) {
    const z = 76.2;
    const y = groundAt(x, z) - 0.7;
    beam(out, 'concrete', [x, y, z], [x, 4.1, z - 0.5], 0.82, 0.7, TINT.cream);
  }
  if (detail === 3) {
    for (let x = -20.5; x <= 20.5; x += 3.15) {
      beam(out, 'metal', [x, arrivalGrade, 73.48], [x, 4.1, 73.48], 0.13, 0.12, TINT.metal);
    }
    for (let x = -27; x <= 27; x += 4.5) {
      beam(out, 'metal', [x, 4.04, 56.5], [x, 4.04, 77.4], 0.15, 0.14, TINT.metal);
    }
  }
}

function columns(out, detail) {
  const count = [10, 16, 22, 22][detail];
  for (let i = 0; i < count; i++) {
    const theta = ((i + 0.42) * TAU) / count;
    const base = position(lowTier, 0, theta, -3.2);
    const top = position(lowTier, 10.75, theta, 0.95);
    base[1] = groundAt(base[0], base[2]) - 0.78;
    beam(out, 'concrete', base, top, detail === 3 ? 1.12 : 1.32, 0.86, TINT.cream);
  }
}

function approachStairs(out, detail) {
  const count = [2, 9, 24, 42][detail];
  for (const sign of [-1, 1]) {
    const [left, right] = sign > 0 ? [32, 45] : [-45, -32];
    const edge = sign > 0 ? 37 : 33;
    const top = sign > 0 ? 45 : 42;
    const end = sign > 0 ? 86 : 83;
    const frontage = (groundAt(left, end) + groundAt(right, end)) / 2;
    const foundation = (start, stop) =>
      Math.min(
        groundAt(left, start),
        groundAt(right, start),
        groundAt(left, stop),
        groundAt(right, stop),
      ) - 0.8;
    box(out, 'concrete', [left, foundation(edge, top), edge], [right, 5.31, top], TINT.cream);
    for (let index = 0; index < count; index++) {
      const start = top + ((end - top) * index) / count;
      const stop = top + ((end - top) * (index + 1)) / count;
      const tread = 5.31 + ((frontage - 5.31) * (index + 0.5)) / count;
      const bottom = Math.min(foundation(start, stop), tread - 0.45);
      box(out, 'concrete', [left, bottom, start], [right, tread, stop], TINT.cream);
    }
  }
}

function rearReturn(out, detail) {
  const count = [12, 24, 36, 48][detail];
  const base = { ...serviceReturn, rx: 43.3, rz: 36.2 };
  const windows = { ...serviceReturn, rx: 48.4, rz: 41.4 };
  solid(out, 'concrete', base, -5.1, 7.5, count, TINT.cream);
  glassBand(out, windows, 7.5, 21.0, count, detail);
  shell(out, serviceReturn, count, [
    { inset: -7.0, y: 20.65, rake: 0 },
    { inset: -0.8, y: 21.7, rake: 0, slot: 'stone', tint: TINT.soffit },
    { inset: 0, y: 23.1, rake: 0, slot: 'stone', tint: TINT.red },
    { inset: -3.4, y: 24.4, rake: 0, slot: 'roof', tint: TINT.roof },
  ]);
}

export function buildMandapam(out, detail = 3) {
  const n = [14, 32, 48, 64][detail];
  rearReturn(out, detail);
  solid(out, 'concrete', groundRing, -5.3, 0.28, n, TINT.stone);
  glassBand(out, groundRing, 0.28, 5.38, n, detail);
  solid(out, 'stone', lowTier, 5.25, 6.3, n, TINT.cream);
  columns(out, detail);
  lowerCanopies(out, detail);
  approachStairs(out, detail);
  glassBand(out, { ...middleTier, rx: 47.8, rz: 62.5 }, 6.3, 13.9, n, detail);
  // The conch's lower rim unfolds into the full width of the first major projecting fascia.
  ringStrip(out, 'stone', middleTier, 11.8, 13.72, -8, -0.2, n, TINT.soffit);
  ringStrip(out, 'stone', middleTier, 13.72, 15.58, -0.2, 0, n, TINT.red);
  ringStrip(out, 'stone', middleTier, 15.58, 16.42, 0, -5.5, n, TINT.lightRed);
  const upperGlass = { ...upperTier, rx: 52.5, rz: 65.8 };
  glassBand(out, upperGlass, 15.7, 27.9, n, detail);
  ringStrip(out, 'stone', upperGlass, 20.18, 20.64, 0.22, 0.22, n, TINT.red);
  // The conch's broad front soffit projects beyond the glazed hall.
  shell(out, upperTier, n, [
    { inset: -10.5, y: 24.5, rake: 0.9 },
    { inset: -3.1, y: 26.2, rake: 1.32, slot: 'stone', tint: TINT.soffit },
    { inset: 0.82, y: 27.1, rake: 1.45, slot: 'stone', tint: TINT.darkRed },
    { inset: 1.1, y: 29.9, rake: 1.55, slot: 'stone', tint: TINT.red },
    { inset: -1.2, y: 30.88, rake: 1.52, slot: 'stone', tint: TINT.lightRed },
    { inset: -5.8, y: 30.7, rake: 1.52, slot: 'roof', tint: TINT.roof },
  ]);
  if (detail) {
    for (const [x, z, w, d] of [
      [-23, -32, 18, 9],
      [7, -44, 26, 11],
      [24, -12, 13, 9],
    ]) {
      box(out, 'roof', [x - w / 2, 30.25, z - d / 2], [x + w / 2, 31.85, z + d / 2], TINT.gray);
    }
  }
}

export const buildDistrict = (out) => buildMandapam(out, 1);
export const buildSkyline = (out) => buildMandapam(out, 0);

export const buildStreet = (out) => buildMandapam(out, 2);
