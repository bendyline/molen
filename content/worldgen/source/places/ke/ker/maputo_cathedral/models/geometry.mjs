/**
 * Cathedral of Our Lady of the Immaculate Conception, Maputo: a white Art Deco church. A stepped
 * tower with clock faces, a louvred belfry and a two-stage spire stands over three pierced slots on
 * the square front, between lower shoulders and side chapels with pinnacles. Behind it a gray
 * concrete barrel vault runs over buttressed walls to tall transept ends and a round apse. A wide
 * stair with pierced balustrades and lantern pillars leads up from the square. Parts, order and
 * proportions come from the open photographs in reference-rights/open-review.md; the outline is OSM
 * way 226884919.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
  cross: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#647370',
    name: 'Stained cathedral glazing',
    roughness: 0.62,
  },
};
const paving = rgb('b3ada0');
const white = rgb('e4e2d9');
const trim = rgb('f0eee7');
const shade = rgb('c4c3bb');
const vaultGray = rgb('a8a7a0');
const ribGray = rgb('97968f');
const pane = rgb('3f4a4d');
const louvre = rgb('564f47');
const dial = rgb('d9dad4');
const steel = rgb('d6d5cd');
const pierced = rgb('8d918d');

// The church floor stands on the stair's top terrace; heights below are above that floor.
const F = 1.6;
const DEEP = -3.4;
const TOWER_Z = 31.2;
const NAVE = 0.855;
const NAVE_HALF = 8.45;
const EAVE = 10.6;

function quad4(out, slot, points, color, toward) {
  let n = normalFor(points[0], points[1], points[2]);
  if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    points = [...points].reverse();
    n = normalFor(points[0], points[1], points[2]);
  }
  out.addQuad(slot, 'palette:#ffffff', points, n, [[0, 0], [1, 0], [1, 1], [0, 1]], color);
}
/** A battered block: `lo` and `hi` are [x, z, width, depth, height above the floor]. */
function taper(out, slot, lo, hi, color) {
  const ring = ([x, z, w, d, h]) => [
    [x - w / 2, F + h, z - d / 2],
    [x + w / 2, F + h, z - d / 2],
    [x + w / 2, F + h, z + d / 2],
    [x - w / 2, F + h, z + d / 2],
  ];
  const [a, b] = [ring(lo), ring(hi)];
  const sides = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
  for (let i = 0; i < 4; i++) quad4(out, slot, [a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], color, sides[i]);
  quad4(out, slot, b, color, [0, 1, 0]);
}
/** A stepped pinnacle of width `w` from height `h0` to its tip at `h1`. */
function pinnacle(out, x, z, w, h0, h1, detail) {
  const at = (s, t) => [x, z, w * s, w * s, h0 + (h1 - h0) * t];
  if (detail < 2) return taper(out, 'wall', at(0.85, -0.05), at(0.3, 1), trim);
  taper(out, 'wall', at(0.82, -0.05), at(0.82, 0.42), trim);
  taper(out, 'wall', at(0.58, 0.38), at(0.58, 0.72), trim);
  taper(out, 'wall', at(0.36, 0.68), at(0.22, 1), trim);
}
/** A battered pier from the ground to height `h` with its pinnacle up to `tip`. */
function pier(out, [x0, z0, w0], [x1, z1, w1], h0, h, tip, detail) {
  taper(out, 'wall', [x0, z0, w0, w0, h0], [x1, z1, w1, w1, h], trim);
  if (tip) pinnacle(out, x1, z1, w1, h, tip, detail);
}

/** A wall seen from outside: `at(s, h, o)` with s along it, h above the floor, o in front of it. */
const face = {
  south: (z) => ({ at: (s, h, o) => [s, F + h, z + o], n: [0, 0, 1] }),
  north: (z) => ({ at: (s, h, o) => [s, F + h, z - o], n: [0, 0, -1] }),
  east: (x) => ({ at: (s, h, o) => [x + o, F + h, s], n: [1, 0, 0] }),
  west: (x) => ({ at: (s, h, o) => [x - o, F + h, s], n: [-1, 0, 0] }),
};
function plate(out, slot, w, s0, s1, h0, h1, o, color) {
  quad4(out, slot, [w.at(s0, h0, o), w.at(s1, h0, o), w.at(s1, h1, o), w.at(s0, h1, o)], color, w.n);
}
/** A tall window slot: dark glazing in a white frame, pierced screens at its head and foot. */
function slot(out, w, s, h0, h1, width, detail) {
  const [a, b] = [s - width / 2, s + width / 2];
  const screen = Math.min(2.4, (h1 - h0) * 0.24);
  if (detail < 2) {
    plate(out, 'glass', w, a, b, h0, h1, 0.06, pane);
    if (detail) for (const [y0, y1] of [[h0, h0 + screen * 0.7], [h1 - screen, h1]]) plate(out, 'wall', w, a + width * 0.2, b - width * 0.2, y0, y1, 0.14, shade);
    return;
  }
  plate(out, 'wall', w, a - 0.2, b + 0.2, h0 - 0.2, h1 + 0.2, 0.05, trim);
  plate(out, 'glass', w, a, b, h0, h1, 0.1, pane);
  const bar = width * 0.055;
  for (const t of [1 / 3, 2 / 3]) plate(out, 'wall', w, a + width * t - bar, a + width * t + bar, h0, h1, 0.15, trim);
  const rows = Math.max(3, Math.round((h1 - h0 - screen * 1.7) / 0.95));
  const low = h0 + screen * 0.7;
  for (let i = 1; i < rows; i++) {
    const y = low + ((h1 - screen - low) * i) / rows;
    plate(out, 'wall', w, a, b, y - 0.045, y + 0.045, 0.19, trim);
  }
  for (const [y0, y1] of [[h0, low], [h1 - screen, h1]]) {
    const n = Math.max(2, Math.round((y1 - y0) / 0.5));
    for (let i = 0; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / n;
      plate(out, 'wall', w, a, b, y - 0.08, y + 0.08, 0.19, trim);
    }
    for (const t of [1 / 6, 1 / 2, 5 / 6]) plate(out, 'wall', w, a + width * t - bar * 1.2, a + width * t + bar * 1.2, y0, y1, 0.23, trim);
  }
}
/** A square clock face with a pale dial and dark hands. */
function clock(out, w, s, h, detail) {
  plate(out, 'glass', w, s - 1.05, s + 1.05, h - 1.05, h + 1.05, 0.08, pane);
  if (!detail) return plate(out, 'wall', w, s - 0.65, s + 0.65, h - 0.65, h + 0.65, 0.14, dial);
  const n = detail > 1 ? 16 : 8;
  const rim = (i) => w.at(s + 0.88 * Math.cos((i / n) * 2 * Math.PI), h + 0.88 * Math.sin((i / n) * 2 * Math.PI), 0.14);
  for (let i = 0; i < n; i += 2) quad4(out, 'wall', [w.at(s, h, 0.14), rim(i), rim(i + 1), rim((i + 2) % n)], dial, w.n);
  if (detail < 2) return;
  plate(out, 'glass', w, s - 0.05, s + 0.05, h - 0.1, h + 0.7, 0.19, pane);
  plate(out, 'glass', w, s - 0.1, s + 0.48, h - 0.06, h + 0.06, 0.23, pane);
}
/** A barrel vault along z or x: a half ellipse on `h0`, closed at both ends. */
function vault(out, along, c, half, a, b, h0, rise, n, slotName, color) {
  const p = (i, s) => {
    const t = (i / n) * Math.PI;
    const u = c - half * Math.cos(t);
    const y = F + h0 + rise * Math.sin(t);
    return along === 'z' ? [u, y, s] : [s, y, u];
  };
  const end = along === 'z' ? [0, 0, 1] : [1, 0, 0];
  const mid = (s) => (along === 'z' ? [c, F + h0, s] : [s, F + h0, c]);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * Math.PI;
    const up = along === 'z' ? [-Math.cos(t), Math.sin(t), 0] : [0, Math.sin(t), -Math.cos(t)];
    quad4(out, slotName, [p(i, a), p(i, b), p(i + 1, b), p(i + 1, a)], color, up);
  }
  for (const [s, sign] of [[a, -1], [b, 1]]) for (let i = 0; i < n; i += 2) quad4(out, 'wall', [mid(s), p(i, s), p(i + 1, s), p(i + 2, s)], white, end.map((v) => v * sign));
}

function tower(out, detail) {
  const z = TOWER_Z;
  const square = (h0, w0, h1, w1, slotName, color) => taper(out, slotName, [0, z, w0, w0, h0], [0, z, w1, w1, h1], color);
  const corners = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
  const faces = [face.south, face.east, face.west, face.north];
  const side = (i, half) => [face.south(z + half), face.east(half), face.west(-half), face.north(z - half)][i];
  const centre = (i) => (i === 1 || i === 2 ? z : 0);

  // First stage: battered corner piers, one tall slot in front, clocks on all four sides.
  square(DEEP - F, 6, 31, 5.8, 'wall', white);
  if (detail) square(30.8, 5.3, 31.5, 5.3, 'wall', trim);
  for (const [a, b] of corners) pier(out, [a * 3.35, z + b * 3.35, 1.35], [a * 2.7, z + b * 2.7, 1.0], DEEP - F, 31, 33.6, detail);
  slot(out, face.south(z + 3), 0, 5.8, 25.3, 1.9, detail);
  for (let i = 0; i < faces.length; i++) {
    if (i) slot(out, side(i, i === 3 ? 2.95 : 2.95), centre(i), 19.6, 25.3, 1.7, detail);
    clock(out, side(i, 2.95), centre(i), 27.6, detail);
  }

  // Belfry: a dark core behind white louvres between four posts.
  square(31.2, 3.4, 41.4, 3.1, 'glass', louvre);
  const slats = [3, 7, 9][detail];
  for (let i = 0; i < slats; i++) {
    const t = (i + 0.5) / slats;
    const half = 2.08 - 0.25 * t;
    const h = 31.6 + 9.4 * t;
    const thick = detail ? 0.22 : 0.5;
    box(out, 'wall', [-half, F + h - thick, z - half], [half, F + h + thick, z + half], white);
  }
  if (detail) square(40.9, 3.9, 41.9, 3.7, 'wall', trim);
  for (const [a, b] of corners) pier(out, [a * 1.98, z + b * 1.98, 0.85], [a * 1.72, z + b * 1.72, 0.75], 31, 41.7, 44.2, detail);

  // Spire: two slotted stages, a stepped tip and the cross.
  square(41.7, 2.4, 48.9, 2.1, 'wall', white);
  square(48.8, 1.5, 53.7, 1.25, 'wall', white);
  for (let i = 0; i < faces.length; i++) {
    slot(out, side(i, 1.16), centre(i), 42.7, 48.2, 0.75, Math.min(detail, 1));
    if (detail) slot(out, side(i, 0.73), centre(i), 49.4, 53, 0.45, 1);
  }
  if (detail) for (const [a, b] of corners) {
    pier(out, [a * 1.12, z + b * 1.12, 0.5], [a * 0.98, z + b * 0.98, 0.42], 41.8, 48.9, 50.9, 1);
    pier(out, [a * 0.7, z + b * 0.7, 0.32], [a * 0.6, z + b * 0.6, 0.26], 48.9, 53.7, 54.8, 1);
  }
  square(53.6, 0.95, 55.4, 0.8, 'wall', trim);
  square(55.3, 0.6, 56.9, 0.42, 'wall', trim);
  box(out, 'cross', [-0.13, F + 56.7, z - 0.13], [0.13, F + 61, z + 0.13], steel);
  box(out, 'cross', [-1.2, F + 59.35, z - 0.12], [1.2, F + 59.62, z + 0.12], steel);
}

function front(out, detail) {
  // Shoulders, then the low side chapels, each with corner piers and pinnacles.
  box(out, 'wall', [-8.2, DEEP, 28.4], [8.2, F + 17.9, 34], white);
  const zFront = 34;
  for (const a of [-1, 1]) {
    pier(out, [a * 8.2, 34.05, 1.4], [a * 7.95, 33.85, 1.05], DEEP - F, 18, 20.3, detail);
    pier(out, [a * 8.2, 28.95, 1.4], [a * 7.95, 28.95, 1.05], DEEP - F, 18, 20.3, detail);
    slot(out, face.south(zFront), a * 5.8, 5.8, 16, 1.8, detail);
    const [x0, x1] = a < 0 ? [-12.6, -8] : [8, 12.6];
    box(out, 'wall', [x0, DEEP, 29.3], [x1, F + 9.3, 33.8], white);
    if (detail) for (const z of [33.55, 29.55]) pier(out, [a * 12.45, z, 1.2], [a * 12.35, z, 0.9], DEEP - F, 9.4, 11.6, detail);
    slot(out, face.south(33.8), a * 10.7, 1.6, 7.7, 1.2, detail);
    slot(out, a < 0 ? face.west(-12.6) : face.east(12.6), 31.55, 1.6, 7.7, 1.2, detail);
  }
  // Three dark doorways under a plain band.
  for (const x of [-5.8, 0, 5.8]) {
    const w = face.south(x ? zFront : TOWER_Z + 3);
    if (detail > 1) plate(out, 'wall', w, x - 1.85, x + 1.85, 0, 3.95, 0.05, trim);
    plate(out, 'glass', w, x - 1.6, x + 1.6, 0.02, 3.7, 0.1, pane);
    if (detail > 1) for (const s of [-0.8, 0, 0.8]) plate(out, 'wall', w, x + s - 0.05, x + s + 0.05, 0.02, 3.7, 0.15, shade);
  }
}

function nave(out, detail) {
  const n = [4, 8, 12][detail];
  const [west, east] = [NAVE - NAVE_HALF, NAVE + NAVE_HALF];
  box(out, 'wall', [west, DEEP, -25.2], [east, F + EAVE, 28.6], white);
  if (detail) box(out, 'wall', [west - 0.16, DEEP, -1.4], [east + 0.16, F + 4.5, 28.5], white);
  vault(out, 'z', NAVE, NAVE_HALF - 0.45, -25.1, 28.5, EAVE - 0.05, 4.95, n, 'roof', vaultGray);
  const bay = 6.02;
  for (const [x, a, w] of [[west, -1, face.west(west)], [east, 1, face.east(east)]]) {
    for (let k = 0; k < 6; k++) {
      const z = k === 5 ? 28.3 : -1.1 + k * bay;
      if (k && k < 5) {
        taper(out, 'wall', [x + a * 0.15, z, 1.3, 1.1, DEEP - F], [x + a * 0.05, z, 0.8, 0.8, 11.2], trim);
        if (detail) pinnacle(out, x + a * 0.05, z, 0.8, 11.2, 12.7, detail);
      }
      if (k < 5 && (detail || k < 4)) slot(out, w, z + (k === 4 ? 3 : bay / 2), 5.3, 9.4, 1.25, detail);
    }
  }
  if (detail > 1) for (let k = 1; k < 5; k++) {
    const z = -1.1 + k * bay;
    vault(out, 'z', NAVE, NAVE_HALF - 0.4, z - 0.22, z + 0.22, EAVE - 0.05, 5.03, n, 'roof', ribGray);
  }
}

function transepts(out, detail) {
  const n = [4, 8, 12][detail];
  box(out, 'wall', [-16.4, DEEP, -25.25], [18.4, F + EAVE, -11.8], white);
  vault(out, 'x', -18.525, 6.35, -16.4, 18.4, EAVE - 0.05, 4.9, n, 'roof', vaultGray);
  for (const [a, x0, x1] of [[-1, -21.7, -15.9], [1, 17.9, 23.7]]) {
    // Tall transept end with three slots.
    box(out, 'wall', [x0, DEEP, -25.4], [x1, F + 17.9, -11.7], white);
    const outer = a < 0 ? x0 : x1;
    const inner = a < 0 ? x1 : x0;
    for (const z of [-24.9, -12.2]) {
      const s = z < -18 ? -1 : 1;
      pier(out, [outer, z + s * 0.1, 1.5], [outer - a * 0.35, z, 1.15], DEEP - F, 18, 20.3, detail);
      if (detail) pier(out, [inner - a * 0.1, z + s * 0.1, 1.2], [inner, z, 1], DEEP - F, 18, 20.3, detail);
    }
    const w = a < 0 ? face.west(x0) : face.east(x1);
    for (const z of [-22.2, -18.55, -14.9]) slot(out, w, z, 5.4, 16.4, 1.4, detail);
    // Low side bay between the transept and the nave windows.
    const [b0, b1] = a < 0 ? [-13.2, -7.4] : [9.1, 14.1];
    box(out, 'wall', [b0, DEEP, -11.9], [b1, F + 9.5, -1.3], white);
    const edge = a < 0 ? b0 : b1;
    if (detail) for (const z of [-1.5, -11.2]) pier(out, [edge, z, 1], [edge - a * 0.1, z, 0.8], DEEP - F, 9.7, 12, detail);
    if (detail) for (const x of [edge - a * 1.7, edge - a * 3.5]) slot(out, face.south(-1.3), x, 4.8, 8, 0.85, detail);
    for (const z of [-8.6, -4.1]) slot(out, a < 0 ? face.west(b0) : face.east(b1), z, 4.8, 8, 0.85, detail);
  }
}

/** Round choir behind the crossing: the mapped outline under a half dome. */
function apse(out, detail) {
  const plan = [[-3.7, -25.1], [-2.9, -27.2], [-1.2, -28.8], [1.2, -30.05], [3.5, -29.59], [5.15, -28.88], [6.57, -27.14], [7.08, -25.1]];
  const [cx, cz] = [1.7, -25.1];
  const steps = detail ? [0, 0.35, 0.7, 0.93] : [0, 0.8];
  const rings = [[1, DEEP - F], [1, EAVE]];
  for (const t of steps.slice(1)) rings.push([Math.sqrt(1 - t * t), EAVE + 3.6 * t]);
  const at = ([x, z], [s, h]) => [cx + (x - cx) * s, F + h, cz + (z - cz) * s];
  for (let j = 1; j < rings.length; j++) for (let i = 0; i + 1 < plan.length; i++) {
    const m = [(plan[i][0] + plan[i + 1][0]) / 2 - cx, j > 1 ? 3 : 0, (plan[i][1] + plan[i + 1][1]) / 2 - cz];
    const roof = j > 1;
    quad4(out, roof ? 'roof' : 'wall', [at(plan[i], rings[j - 1]), at(plan[i + 1], rings[j - 1]), at(plan[i + 1], rings[j]), at(plan[i], rings[j])], roof ? vaultGray : white, m);
  }
  const last = rings.at(-1);
  for (let i = 1; i + 2 < plan.length; i += 2) quad4(out, 'roof', [at(plan[0], last), at(plan[i], last), at(plan[i + 1], last), at(plan[i + 2], last)], vaultGray, [0, 1, 0]);
}

/** A flat balustrade between two plan points: base and rail with a pierced screen between them. */
function balustrade(out, [x0, z0], [x1, z1], h, detail) {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const t = 0.17;
  const lo = [Math.min(x0, x1) - (alongX ? 0 : t), Math.min(z0, z1) - (alongX ? t : 0)];
  const hi = [Math.max(x0, x1) + (alongX ? 0 : t), Math.max(z0, z1) + (alongX ? t : 0)];
  box(out, 'wall', [lo[0], F + h - 0.1, lo[1]], [hi[0], F + h + 1.1, hi[1]], trim);
  if (detail < 2) return;
  const [s0, s1] = alongX ? [lo[0], hi[0]] : [lo[1], hi[1]];
  const count = Math.max(2, Math.round((s1 - s0) / 0.75));
  const step = (s1 - s0) / count;
  for (const w of alongX ? [face.south(hi[1]), face.north(lo[1])] : [face.east(hi[0]), face.west(lo[0])]) for (let i = 0; i < count; i++) {
    const c = s0 + (i + 0.5) * step;
    for (const y of [0.28, 0.62]) plate(out, 'glass', w, c - 0.25, c + 0.25, h + y, h + y + 0.24, 0.04, pierced);
  }
}
/** A stepped post on a balustrade, square and upright. */
function post(out, x, z, h0, h1, detail) {
  const at = (w, t) => [x, z, w, w, h0 + (h1 - h0) * t];
  taper(out, 'wall', at(0.66, 0), at(0.66, detail > 1 ? 0.6 : 0.8), trim);
  if (detail < 2) return;
  taper(out, 'wall', at(0.46, 0.58), at(0.46, 0.84), trim);
  taper(out, 'wall', at(0.2, 0.82), at(0.18, 1), shade);
}
/** A flight of steps from height h0 at z0 down to h1 at z1, with sloping pierced balustrades. */
function flight(out, half, z0, z1, h0, h1, count, detail) {
  const steps = [2, 5, count][detail];
  for (let i = 0; i < steps; i++) {
    box(out, 'base', [-half, DEEP, z0 + ((z1 - z0) * i) / steps], [half, F + h0 - ((h0 - h1) * (i + 1)) / (steps + 1), z0 + ((z1 - z0) * (i + 1)) / steps], paving);
  }
  const top = (z, d) => F + h0 + ((h1 - h0) * (z - z0)) / (z1 - z0) + d;
  for (const s of [-1, 1]) {
    const [xa, xb] = [s * half, s * (half + 0.34)];
    quad4(out, 'wall', [[xa, DEEP, z0], [xa, DEEP, z1], [xa, top(z1, 1.1), z1], [xa, top(z0, 1.1), z0]], trim, [-s, 0, 0]);
    quad4(out, 'wall', [[xb, DEEP, z0], [xb, DEEP, z1], [xb, top(z1, 1.1), z1], [xb, top(z0, 1.1), z0]], trim, [s, 0, 0]);
    quad4(out, 'wall', [[xa, top(z0, 1.1), z0], [xb, top(z0, 1.1), z0], [xb, top(z1, 1.1), z1], [xa, top(z1, 1.1), z1]], trim, [0, 1, 0]);
    quad4(out, 'wall', [[xa, DEEP, z1], [xb, DEEP, z1], [xb, top(z1, 1.1), z1], [xa, top(z1, 1.1), z1]], trim, [0, 0, 1]);
    if (detail < 2) continue;
    const n = Math.round((z1 - z0) / 0.75);
    for (const [x, o] of [[xa, -s], [xb, s]]) for (let i = 0; i < n; i++) for (const d of [0.28, 0.62]) {
      const c = z0 + ((i + 0.5) * (z1 - z0)) / n;
      const at = x + o * 0.04;
      quad4(out, 'glass', [[at, top(c - 0.25, d), c - 0.25], [at, top(c + 0.25, d), c + 0.25], [at, top(c + 0.25, d + 0.24), c + 0.25], [at, top(c - 0.25, d + 0.24), c - 0.25]], pierced, [o, 0, 0]);
    }
  }
}
function lantern(out, x, z, h, detail) {
  taper(out, 'wall', [x, z, 1.05, 1.05, DEEP - F], [x, z, 0.88, 0.88, h + 5.9], trim);
  if (!detail) return;
  taper(out, 'wall', [x, z, 0.6, 0.6, h + 5.8], [x, z, 0.5, 0.5, h + 6.35], trim);
  taper(out, 'glass', [x, z, 0.34, 0.34, h + 6.3], [x, z, 0.3, 0.3, h + 7.0], shade);
  if (detail > 1) for (const w of [face.south(z + 0.45), face.north(z - 0.45), face.east(x + 0.45), face.west(x - 0.45)]) {
    const c = w.n[0] ? z : x;
    plate(out, 'glass', w, c - 0.26, c + 0.26, h + 4.95, h + 5.6, 0.04, pane);
  }
}
/** Terrace before the doors, a short upper flight, a landing and a wider lower flight. */
function forecourt(out, detail) {
  const [edge, upper, landing, foot] = [41, 43.9, 49.5, 53.7];
  const [outer, narrow, wide] = [17.5, 14.2, 17.2];
  const [mid, low] = [-1.35, -3.35];
  box(out, 'wall', [-outer, DEEP, 33.4], [outer, F - 0.12, edge], white);
  box(out, 'base', [-outer, F - 0.12, 33.4], [outer, F, edge], paving);
  flight(out, narrow, edge, upper, 0, mid, 8, detail);
  box(out, 'base', [-wide, DEEP, edge - 0.05], [wide, F + mid, landing], paving);
  flight(out, wide, landing, foot, mid, low, 12, detail);
  for (const s of [-1, 1]) {
    balustrade(out, [s * (narrow + 0.3), edge - 0.2], [s * (outer - 0.2), edge - 0.2], 0, detail);
    balustrade(out, [s * (outer - 0.2), 37.6], [s * (outer - 0.2), edge - 0.4], 0, detail);
    balustrade(out, [s * (wide + 0.17), edge + 0.05], [s * (wide + 0.17), landing], mid, detail);
    if (detail) {
      for (const [x, z, h] of [[narrow + 0.2, edge - 0.2, 2.9], [outer - 0.2, edge - 0.2, 3.1], [outer - 0.2, 37.6, 2.6]]) post(out, s * x, z, -0.05, h, detail);
      for (const [x, z, h] of [[narrow + 0.2, upper, 2.7], [wide + 0.2, 46, 2.5], [wide + 0.2, landing, 3]]) post(out, s * x, z, mid - 0.05, mid + h, detail);
    }
    lantern(out, s * (wide + 0.6), foot + 0.35, low, detail);
  }
}

function build(out, detail) {
  tower(out, detail);
  front(out, detail);
  nave(out, detail);
  transepts(out, detail);
  apse(out, detail);
  forecourt(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
