/** Merinos center in Bursa: the terracotta-clad fibre factory with its sawtooth halls and tall front block,
 *  and the glazed congress hall under one wide metal roof beside it. */
import plan from './exterior-fit.json' with { type: 'json' };
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86 },
  panel: { slot: 'wall', localRef: 'palette:#ffffff', name: 'Terracotta and pale panels', roughness: 0.8 },
  metal: { graph: 'metal_painted', slot: 'roof', roughness: 0.6, metallic: 0.22 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Dark hall glazing',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.16,
  },
};
const terracotta = ['c4704b', 'be6b47', 'c97650'].map(rgb);
const joint = rgb('8f4c33');
const pilaster = rgb('c4c8ca');
const coping = rgb('ced1d0');
const zinc = ['8f9698', '979d9e'].map(rgb);
const seam = rgb('7f8688');
const panel = rgb('cfd0cb');
const base = rgb('b3b0a6');
const paving = rgb('cdc7b8');
const roof = ['6d747b', '757c82'].map(rgb);
const soffit = rgb('565c66');
const lip = rgb('9aa0a5');
const dark = ['34414a', '3d4b54', '2e3a42'].map(rgb);
const clear = ['5d727a', '6b7f86'].map(rgb);
const mullion = rgb('a7adb0');
const white = rgb('e2e2dc');
const door = rgb('a29d8d');

const up = [0, 1, 0];
const down = [0, -1, 0];
const corner = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function doubleArea(a, b, c) {
  const u = b.map((n, i) => n - a[i]),
    v = c.map((n, i) => n - a[i]);
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
}
/** A face of three or four corners, turned towards `toward`; a twisted one becomes two triangles. */
function face(out, key, points, color, toward) {
  const p = points.filter((q, i) => {
    const last = points[(i + points.length - 1) % points.length];
    return Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]) > 0.004;
  });
  const triangle = (a, b, c) => {
    if (doubleArea(a, b, c) < 2e-3) return;
    const t = dot(normalFor(a, b, c), toward) < 0 ? [a, c, b] : [a, b, c];
    out.addTriangle(key, 'palette:#ffffff', t, normalFor(...t), corner, color);
  };
  if (p.length === 3) triangle(...p);
  if (p.length !== 4) return;
  const whole = doubleArea(p[0], p[1], p[2]) > 2e-3 && doubleArea(p[0], p[2], p[3]) > 2e-3;
  if (whole && dot(normalFor(p[0], p[1], p[2]), normalFor(p[0], p[2], p[3])) > 0.9995) {
    const q = dot(normalFor(p[0], p[1], p[2]), toward) < 0 ? p.toReversed() : p;
    quad(out, key, q, normalFor(q[0], q[1], q[2]), color);
  } else {
    triangle(p[0], p[1], p[2]);
    triangle(p[0], p[2], p[3]);
  }
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const negative = (v) => v.map((n) => -n);
const middle = (ring) => [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
/** Outward direction of the edge a-b of a convex outline around `inside`. */
function outside(a, b, inside) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [(b[1] - a[1]) / length, 0, (a[0] - b[0]) / length];
  return n[0] * (a[0] - inside[0]) + n[2] * (a[1] - inside[1]) < 0 ? negative(n) : n;
}
/** Upright face over the plan line a-b, moved `off` meters along `n`. */
function upright(out, key, a, b, y0, y1, color, n, off = 0) {
  const at = (p, y) => [p[0] + n[0] * off, y, p[1] + n[2] * off];
  face(out, key, [at(a, y0), at(b, y0), at(b, y1), at(a, y1)], color, n);
}
/** Walls round a convex outline, with an optional flat top. */
function shaft(out, key, ring, y0, y1, color, top) {
  const inside = middle(ring);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    upright(out, key, a, b, y0, y1, color, outside(a, b, inside));
  });
  if (!top) return;
  const [key2, tint] = top;
  if (ring.length === 4) face(out, key2, ring.map(([x, z]) => [x, y1, z]), tint, up);
  else
    for (let i = 2; i < ring.length; i++)
      face(out, key2, [ring[0], ring[i - 1], ring[i]].map(([x, z]) => [x, y1, z]), tint, up);
}
/** A pier that stands `deep` meters out from the wall a-b, centered at `t` meters along it. */
function pier(out, a, b, n, t, wide, deep, y0, y1, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (s, d) => {
    const p = mix(a, b, s / length);
    return [p[0] + n[0] * d, p[1] + n[2] * d];
  };
  const [p, q, r, s] = [at(t - wide / 2, 0), at(t + wide / 2, 0), at(t + wide / 2, deep), at(t - wide / 2, deep)];
  const along = [(b[0] - a[0]) / length, 0, (b[1] - a[1]) / length];
  upright(out, 'panel', s, r, y0, y1, color, n);
  upright(out, 'panel', p, s, y0, y1, color, negative(along));
  upright(out, 'panel', r, q, y0, y1, color, along);
  face(out, 'panel', [p, q, r, s].map(([x, z]) => [x, y1, z]), coping, up);
}

// Heights over the model base. The photographed front stands on ground at 5.3 m.
const foot = plan.floor;
const ground = 5.3;
const tall = { width: 16.5, top: ground + 16, tower: ground + 19.2, bays: 22 };
const halls = { eave: ground + 5.4, ridge: ground + 8.1 };
const [northwest, northeast, southeast, southwest] = plan.historic;
const across = (from, to, meters) => mix(from, to, meters / Math.hypot(to[0] - from[0], to[1] - from[1]));
const blockSouth = across(southeast, southwest, tall.width);
const blockNorth = across(northeast, northwest, tall.width);

/** Terracotta wall; close by it shows the joints between the panel rows. */
function clad(out, detail, a, b, n, y0, y1, k = 0) {
  upright(out, 'panel', a, b, y0, y1, terracotta[k % 3], n);
  if (detail < 3) return;
  for (let y = Math.max(y0, -2) + 1.2; y < y1 - 0.5; y += 1.2) upright(out, 'panel', a, b, y, y + 0.05, joint, n, 0.03);
}
/** Tall window of the photographed front: dark glass with flat bars. */
function slot(out, detail, a, b, n, y0, y1) {
  upright(out, 'glass', a, b, y0, y1, clear[0], n, 0.06);
  if (detail < 2) return;
  const rows = detail === 3 ? 11 : 6;
  for (let i = 0; i <= rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows;
    upright(out, 'panel', a, b, y - 0.05, y + 0.05, mullion, n, 0.1);
  }
}

function frontBlock(out, detail) {
  const ring = [southeast, blockSouth, blockNorth, northeast];
  const inside = middle(ring);
  const { top, bays } = tall;
  // South front with its four piers, tall window, door and stair tower.
  const south = outside(southeast, blockSouth, inside);
  const at = (m) => across(southeast, blockSouth, m);
  clad(out, detail, southeast, at(6.65), south, foot, top, 0);
  clad(out, detail, at(6.65), at(9.5), south, foot, top, 1);
  clad(out, detail, at(9.5), blockSouth, south, foot, top, 0);
  for (const m of [0.375, 6.65, 9.5, 16.125]) pier(out, southeast, blockSouth, south, m, 0.75, 0.4, foot, top + 0.15, pilaster);
  if (detail) {
    slot(out, detail, at(7.03), at(9.12), south, ground + 6.1, ground + 13.9);
    upright(out, 'panel', at(7.5), at(9), ground - 0.4, ground + 2.3, door, south, 0.07);
  }
  // North front, on no open photograph: the same piers and window without the door.
  const north = outside(northeast, blockNorth, inside);
  const far = (m) => across(northeast, blockNorth, m);
  clad(out, detail, northeast, blockNorth, north, foot, top, 1);
  for (const m of [0.375, 6.65, 9.5, 16.125]) pier(out, northeast, blockNorth, north, m, 0.75, 0.4, foot, top + 0.15, pilaster);
  if (detail) slot(out, detail, far(7.03), far(9.12), north, ground + 6.1, ground + 13.9);
  // Long sides: one deep pale pier per bay.
  for (const [a, b, low] of [
    [blockSouth, blockNorth, halls.eave - 0.6],
    [southeast, northeast, foot],
  ]) {
    const n = outside(a, b, inside);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    clad(out, detail, a, b, n, low, top, 2);
    const step = length / bays;
    for (let i = 0; i <= bays; i++) {
      const m = Math.min(length - 0.52, Math.max(0.52, i * step));
      pier(out, a, b, n, m, 0.9, 1.15, low, top + 0.15, pilaster);
      if (detail > 1 && i < bays) slot(out, detail - 1, across(a, b, (i + 0.37) * step), across(a, b, (i + 0.63) * step), n, ground + 8.9, ground + 14);
    }
  }
  shaft(out, 'panel', ring.map((p) => mix(p, inside, -0.0015)), top, top + 0.3, coping, ['metal', zinc[1]]);
  // Stair tower: a front part flush with the piers and a wider part behind it.
  const deep = (m, d) => {
    const p = at(m);
    return [p[0] - south[0] * d, p[1] - south[2] * d];
  };
  const parts = [
    [[0.6, -0.2], [7.1, -0.2], [7.1, 4], [0.6, 4]],
    [[0.6, 4], [10, 4], [10, 9], [0.6, 9]],
  ];
  parts.forEach((part, k) => {
    const ring2 = part.map(([m, d]) => deep(m, d));
    shaft(out, 'panel', ring2, top - 0.05, tall.tower - k * 0.05, terracotta[k], ['metal', zinc[0]]);
    if (detail) shaft(out, 'panel', ring2.map((p) => mix(p, middle(ring2), -0.012)), tall.tower - k * 0.05, tall.tower + 0.25 - k * 0.05, coping, ['metal', zinc[0]]);
  });
}

function sawtoothHalls(out, detail) {
  const ring = [blockSouth, southwest, northwest, blockNorth];
  const inside = middle(ring);
  const { eave, ridge } = halls;
  const { bays } = tall;
  // Low walls. Only the south one is on an open photograph; the others repeat it with the tall windows.
  for (const [k, [a, b]] of [
    [blockSouth, southwest],
    [southwest, northwest],
    [northwest, blockNorth],
  ].entries()) {
    const n = outside(a, b, inside);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    clad(out, detail, a, b, n, foot, eave - 0.35, k);
    upright(out, 'panel', a, b, eave - 0.35, eave, coping, n, 0);
    if (!detail) continue;
    const step = length / Math.round(length / (3 * 7.32));
    for (let m = step / 2; m < length; m += step) {
      const low = k === 1 ? 2.4 : 6.6;
      for (const s of [-1.5, 1.5]) pier(out, a, b, n, m + s, 0.75, 0.4, foot, eave + 0.1, pilaster);
      slot(out, detail - 1, across(a, b, m - 1.1), across(a, b, m + 1.1), n, low, eave - 0.9);
    }
  }
  // Sawtooth roof: gray metal rising to the north, north lights behind each ridge.
  const row = (t, s) => mix(mix(blockSouth, blockNorth, t), mix(southwest, northwest, t), s);
  const slope = 0.87;
  for (let i = 0; i < bays; i++) {
    const [t0, t1, t2] = [i / bays, (i + slope) / bays, (i + 1) / bays];
    const at = (t, s, y) => {
      const p = row(t, s);
      return [p[0], y, p[1]];
    };
    face(out, 'metal', [at(t0, 0, eave), at(t0, 1, eave), at(t1, 1, ridge), at(t1, 0, ridge)], zinc[i % 2], up);
    face(out, 'glass', [at(t1, 0, ridge), at(t1, 1, ridge), at(t2, 1, eave), at(t2, 0, eave)], clear[i % 2], [0, 0.2, 1]);
    face(out, 'panel', [at(t0, 1, eave), at(t1, 1, ridge), at(t2, 1, eave)], coping, [1, 0, 0]);
    face(out, 'panel', [at(t0, 0, eave), at(t1, 0, ridge), at(t2, 0, eave)], coping, [-1, 0, 0]);
    if (detail < 2) continue;
    const seams = detail === 3 ? 40 : 14;
    for (let k = 1; k < seams; k++) {
      const s = k / seams,
        w = 0.00045;
      face(out, 'metal', [at(t0, s - w, eave + 0.04), at(t0, s + w, eave + 0.04), at(t1, s + w, ridge + 0.04), at(t1, s - w, ridge + 0.04)], seam, up);
      if (detail === 3 || k % 2)
        face(out, 'panel', [at(t1, s - w, ridge + 0.02), at(t1, s + w, ridge + 0.02), at(t2, s + w, eave + 0.05), at(t2, s - w, eave + 0.05)].map(([x, y, z]) => [x, y, z + 0.03]), mullion, [0, 0.2, 1]);
    }
    for (const side of [-1, 1])
      face(out, 'panel', [at(t1, 0, ridge - 0.02), at(t1, 1, ridge - 0.02), at(t1, 1, ridge + 0.18), at(t1, 0, ridge + 0.18)], coping, [0, 0, side]);
  }
}

// Congress hall. Wall top and roof edge were read from the photograph at the southwest corner.
const hall = { sill: 3.2, glassTop: ground + 9.9, wallTop: ground + 11.8, edge: ground + 14.6, crown: ground + 18.4, over: [3.6, 5, 3.6, 5] };
function congressHall(out, detail) {
  const [southWest, northWest, northEast, southEast] = plan.modern;
  const ring = [southWest, northWest, northEast, southEast];
  const inside = middle(ring);
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % 4];
    const n = outside(a, b, inside);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const end = 5.2;
    const at = (m) => across(a, b, m);
    // Pale corner piers with darkly glazed fields between them, and a pale band above.
    for (const [m0, m1] of [
      [0, end],
      [length - end, length],
    ]) {
      upright(out, 'panel', at(m0), at(m1), foot, hall.wallTop, panel, n);
      if (detail === 3) for (let y = 1; y < hall.wallTop; y += 1.45) upright(out, 'panel', at(m0), at(m1), y, y + 0.05, base, n, 0.03);
    }
    upright(out, 'panel', at(end), at(length - end), hall.glassTop, hall.wallTop, panel, n);
    upright(out, 'stone', at(end), at(length - end), foot, foot + 3, base, n);
    const fields = [1, 8, 20, 44][detail] * (length > 100 ? 1 : 0.5);
    const count = Math.max(1, Math.round(fields));
    for (let i = 0; i < count; i++) {
      const [p, q] = [at(end + ((length - 2 * end) * i) / count), at(end + ((length - 2 * end) * (i + 1)) / count)];
      upright(out, 'glass', p, q, foot + 3, hall.glassTop, dark[(i * 2 + k) % 3], n);
      if (detail > 1 && i) upright(out, 'panel', mix(p, q, -0.02), mix(p, q, 0.02), foot + 3, hall.glassTop, mullion, n, 0.05);
    }
    if (detail > 1)
      for (let y = 0.6; y < hall.glassTop - 0.5; y += detail === 3 ? 1.9 : 3.8) upright(out, 'panel', at(end), at(length - end), y, y + 0.09, mullion, n, 0.04);
  });
  // One wide roof: its rounded underside starts at the wall and turns up to the edge.
  const offset = (scale) => {
    const lines = ring.map((a, k) => {
      const b = ring[(k + 1) % 4];
      const n = outside(a, b, inside);
      const d = hall.over[k] * scale;
      return [a[0] + n[0] * d, a[1] + n[2] * d, b[0] - a[0], b[1] - a[1]];
    });
    return lines.map((q, k) => {
      const p = lines[(k + 3) % 4];
      const determinant = p[2] * q[3] - p[3] * q[2];
      const s = ((q[0] - p[0]) * q[3] - (q[1] - p[1]) * q[2]) / determinant;
      return [p[0] + p[2] * s, p[1] + p[3] * s];
    });
  };
  const turns = [1, 2, 4, 7][detail];
  const curve = Array.from({ length: turns + 1 }, (_, i) => {
    const angle = (i / turns) * (Math.PI / 2);
    return [Math.sin(angle), hall.wallTop + (hall.edge - hall.wallTop) * (1 - Math.cos(angle))];
  });
  const rings = curve.map(([s]) => offset(s));
  for (let i = 1; i < curve.length; i++)
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      const n = outside(ring[k], ring[j], inside);
      const at = (r, m) => [rings[r][m][0], curve[r][1], rings[r][m][1]];
      face(out, 'metal', [at(i - 1, k), at(i - 1, j), at(i, j), at(i, k)], soffit, [n[0], -1, n[2]]);
    }
  const rim = rings.at(-1);
  shaft(out, 'metal', rim, hall.edge, hall.edge + 0.45, lip);
  // The top is on no open photograph: a shallow crown.
  const cells = [3, 6, 10, 16][detail];
  const rise = (t) => 1 - (2 * t - 1) ** 2;
  const at = (u, v) => {
    const p = mix(mix(rim[0], rim[3], u), mix(rim[1], rim[2], u), v);
    return [p[0], hall.edge + 0.45 + (hall.crown - hall.edge - 0.45) * rise(u) * Math.min(1, 2.2 * rise(v)), p[1]];
  };
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < cells; j++)
      face(out, 'metal', [at(i / cells, j / cells), at((i + 1) / cells, j / cells), at((i + 1) / cells, (j + 1) / cells), at(i / cells, (j + 1) / cells)], roof[j % 2], up);
}

function entryGround(x) {
  const levels = plan.entry.groundProfile;
  if (x < levels[0][0]) return levels[0][1];
  if (x >= levels.at(-1)[0]) return levels.at(-1)[1];
  const i = levels.findIndex(([a]) => a > x);
  const [ax, ay] = levels[i - 1],
    [bx, by] = levels[i];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
}
/** Curved glass foyer on its mapped plan in the north, with white round columns inside the glass line. */
function foyer(out, detail) {
  const curve = detail ? plan.curved : plan.curved.filter((_p, i) => i < 2 || i % 2);
  const inside = middle(curve);
  const top = ground + 6.4;
  const line = curve.map(([x, z]) => [x, 106.5 + (z - 106.5) * 0.87]);
  shaft(out, 'panel', curve, top, top + 1, panel, ['metal', roof[0]]);
  for (let i = 1; i < curve.length; i++) {
    const j = (i + 1) % curve.length;
    const [a, b, p, q] = [line[i], line[j], curve[i], curve[j]];
    const n = outside(a, b, inside);
    face(out, 'panel', [a, b, q, p].map(([x, z]) => [x, top, z]), panel, down);
    const at = ([x, z], y) => [x, y, z];
    const [ga, gb] = [entryGround(a[0]) + 0.1, entryGround(b[0]) + 0.1];
    face(out, 'stone', [at(a, foot), at(b, foot), at(b, gb), at(a, ga)], base, n);
    face(out, 'glass', [at(a, ga), at(b, gb), at(b, top), at(a, top)], clear[i % 2], n);
    if (detail < 2) continue;
    const parts = detail === 3 ? 4 : 2;
    for (let k = 0; k < parts; k++) {
      const m = mix(a, b, k / parts);
      beam(out, 'panel', [m[0], entryGround(m[0]), m[1]], [m[0], top, m[1]], 0.12, 0.12, mullion);
    }
    for (const y of detail === 3 ? [2.4, 5.2, 8.4] : [4.4]) upright(out, 'panel', a, b, y, y + 0.1, mullion, n, 0.05);
  }
  if (!detail) return;
  const sides = [0, 6, 10, 16][detail];
  for (const [x, z] of [
    [-178, 111],
    [-169, 114.4],
    [-159, 115.4],
    [-149, 114.2],
    [-141, 111.2],
  ]) {
    const ring = Array.from({ length: sides }, (_, i) => [x + 0.5 * Math.cos((i / sides) * 2 * Math.PI), z + 0.5 * Math.sin((i / sides) * 2 * Math.PI)]);
    shaft(out, 'panel', ring, entryGround(x) - 0.4, top + 0.02, white);
  }
}
function forecourt(out) {
  const rows = plan.entry.sections;
  // The paving lies up to half a meter over the open terrain, so its sides reach 1.2 m down.
  const side = (a, b, toward) => face(out, 'stone', [[a[0], a[1] - 1.2, a[2]], a, b, [b[0], b[1] - 1.2, b[2]]], base, toward);
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    for (let j = 1; j < a.length; j++) face(out, 'stone', [a[j - 1], b[j - 1], b[j], a[j]], paving, up);
    side(a.at(-1), b.at(-1), [0, 0, 1]);
  }
  for (const [row, toward] of [
    [rows[0], [-1, 0, 0]],
    [rows.at(-1), [1, 0, 0]],
  ])
    for (let j = 1; j < row.length; j++) side(row[j - 1], row[j], toward);
}

function build(out, detail) {
  frontBlock(out, detail);
  sawtoothHalls(out, detail);
  congressHall(out, detail);
  foyer(out, detail);
  if (detail) forecourt(out);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
