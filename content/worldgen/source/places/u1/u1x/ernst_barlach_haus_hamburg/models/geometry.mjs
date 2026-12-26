/**
 * Ernst Barlach Haus in Hamburg's Jenischpark on its mapped outline.
 * +Z faces the meadow in the west, +X is south; y = 0 is the ground before the west front.
 * Measurements and assumptions: reference-rights/open-review.md.
 */
import { readFileSync } from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  whiteBrick: { slot: 'wall', graph: 'brick_glazed', roughness: 0.7 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.22 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.22 },
};

const { outline, wings, frontZ, door, letters, poster, lamp, court } = JSON.parse(
  readFileSync(new URL('./site-controls.json', import.meta.url)),
);
const ROOF = 4.7;
const FOOT = -3;
const PARAPET = 0.3;
const NORTH = ROOF - 2.66;
const SOUTH = ROOF + 0.2;
const STEP = 0.29;
const FLOOR = 0.44;

const chalk = rgb('f8f8f3');
const metal = rgb('8f9590');
const dark = rgb('3c4241');
const steel = rgb('a4aaa8');
const leaf = rgb('b9bdba');
const pane = rgb('46545a');
const sky = rgb('a9c1c6');
const skyDeep = rgb('8fa9b0');
const slab = rgb('a3a49e');
const roofGrey = rgb('8d8f89');
const sheet = rgb('b7bfb3');
const globe = rgb('f2f1ea');

const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Ring moved outward by d (inward when negative) with mitred corners. */
function offset(ring, d) {
  return ring.map((p, i) => {
    const A = wallFace(ring.at(i - 1), p),
      B = wallFace(p, ring[(i + 1) % ring.length]);
    const k = d / (1 + A.normal[0] * B.normal[0] + A.normal[1] * B.normal[1]);
    return [p[0] + (A.normal[0] + B.normal[0]) * k, p[1] + (A.normal[1] + B.normal[1]) * k];
  });
}

/** One flat-roofed block; `joint` is the edge that leans on another block. */
function block(out, tier, points, top, { joint, jointFoot, front } = {}) {
  const ring = outwardRing(points);
  const isJoint = (a, b) =>
    joint && ((same(a, joint[0]) && same(b, joint[1])) || (same(a, joint[1]) && same(b, joint[0])));
  const deck = tier === 0 ? top : top - PARAPET;
  const outer = offset(ring, 0.05),
    inner = offset(ring, -0.28);
  const edge = tier === 0 ? top : top - 0.12;
  for (let i = 0; i < ring.length; i++) {
    const n = (i + 1) % ring.length;
    const F = wallFace(ring[i], ring[n]);
    const jointed = isJoint(ring[i], ring[n]);
    if (jointed && jointFoot === undefined) continue;
    if (front && Math.abs(F.normal[1]) > 0.99 && F.normal[1] > 0 && F.length > 30)
      entranceWall(out, tier, F, edge);
    else rect(out, 'whiteBrick', F, 0, F.length, jointed ? jointFoot : FOOT, edge, 0, chalk);
    if (tier === 0) continue;
    const P = ([x, z], y) => [x, y, z];
    const [o0, o1, i0, i1] = [outer[i], outer[n], inner[i], inner[n]];
    quad4(out, 'trim', P(o0, edge), P(o1, edge), P(o1, top), P(o0, top), metal);
    quad4(out, 'trim', P(o0, top), P(o1, top), P(i1, top), P(i0, top), metal);
    quad4(out, 'trim', P(ring[i], edge), P(ring[n], edge), P(o1, edge), P(o0, edge), metal);
    quad4(out, 'trim', P(i1, deck), P(i0, deck), P(i0, top), P(i1, top), metal);
  }
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((n) => ring[n]);
    const turn = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const [q, r] = turn > 0 ? [b, c] : [c, b];
    tri(out, 'roof', [a[0], deck, a[1]], [q[0], deck, q[1]], [r[0], deck, r[1]], roofGrey);
  }
}

/** The closed west wall with its one doorway. */
function entranceWall(out, tier, F, top) {
  const at = (x) => x - F.origin[0];
  const [a, b] = door.x.map(at);
  const head = ROOF - door.headBelowRoof;
  if (tier === 0) {
    rect(out, 'whiteBrick', F, 0, F.length, FOOT, top, 0, chalk);
    rect(out, 'glass', F, a, b, FLOOR, head, 0.08, dark);
    return;
  }
  rect(out, 'whiteBrick', F, 0, F.length, FOOT, FLOOR, 0, chalk);
  rect(out, 'whiteBrick', F, 0, a, FLOOR, head, 0, chalk);
  rect(out, 'whiteBrick', F, b, F.length, FLOOR, head, 0, chalk);
  rect(out, 'whiteBrick', F, 0, F.length, head, top, 0, chalk);
  const deep = -door.depth;
  const cheek = (u, sign) => {
    const p = [F.P(u, FLOOR, 0), F.P(u, FLOOR, deep), F.P(u, head, deep), F.P(u, head, 0)];
    quad4(out, 'trim', ...(sign > 0 ? p : p.reverse()), dark);
  };
  cheek(a, 1);
  cheek(b, -1);
  quad4(out, 'paving', F.P(a, FLOOR, 0), F.P(b, FLOOR, 0), F.P(b, FLOOR, deep), F.P(a, FLOOR, deep), slab);
  quad4(out, 'trim', F.P(a, head, deep), F.P(b, head, deep), F.P(b, head, 0), F.P(a, head, 0), dark);
  rect(out, 'glass', F, a, b, FLOOR, head, deep, pane);
  if (tier < 2) return;
  // Steel lining around the doorway, glazed screen and the pale door leaf.
  fbox(out, 'trim', F, a - 0.03, a + 0.06, FLOOR, head + 0.03, -0.14, 0.04, dark);
  fbox(out, 'trim', F, b - 0.06, b + 0.03, FLOOR, head + 0.03, -0.14, 0.04, dark);
  fbox(out, 'trim', F, a + 0.06, b - 0.06, head - 0.06, head + 0.03, -0.14, 0.04, dark, { bottom: true });
  const split = a + (b - a) * 0.52;
  fbox(out, 'trim', F, split - 0.05, split + 0.05, FLOOR, head, deep - 0.05, deep + 0.1, dark);
  fbox(out, 'trim', F, a, b, head - 0.42, head - 0.34, deep - 0.05, deep + 0.08, dark, { bottom: true });
  fbox(out, 'trim', F, split + 0.09, b - 0.1, FLOOR + 0.02, head - 0.46, deep - 0.05, deep + 0.06, leaf);
  fbox(out, 'trim', F, b - 0.24, b - 0.2, FLOOR + 0.85, FLOOR + 1.35, deep, deep + 0.12, dark, { bottom: true });
}

/** Low stone platform with the upper step and two handrails in front of the door. */
function platform(out, tier, F, at) {
  const [x0, x1] = door.platform.map(at);
  fbox(out, 'paving', F, x0, x1, -0.9, STEP, -0.1, door.platformDepth, slab, { bottom: true });
  if (tier === 0) return;
  const [s0, s1] = door.step.map(at);
  fbox(out, 'paving', F, s0, s1, STEP - 0.1, FLOOR, -0.06, door.stepDepth, slab);
  if (tier < 2) return;
  for (const u of [s0 + 0.07, s1 - 0.07]) {
    for (const d of [0.14, door.stepDepth - 0.05])
      fbox(out, 'trim', F, u - 0.02, u + 0.02, FLOOR - 0.02, FLOOR + 0.96, d - 0.02, d + 0.02, steel);
    fbox(out, 'trim', F, u - 0.025, u + 0.025, FLOOR + 0.96, FLOOR + 1.01, 0.1, door.stepDepth - 0.01, steel, {
      bottom: true,
    });
  }
}

// Strokes of the capitals in a unit box.
const STROKES = {
  A: [[0, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.18, 0.36, 0.72, 0.36]],
  B: [[0, 0, 0, 1], [0, 1, 0.72, 1], [0.72, 1, 0.72, 0.5], [0, 0.5, 0.8, 0.5], [0.8, 0.5, 0.8, 0], [0.8, 0, 0, 0]],
  C: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0, 0.8, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.75, 1], [0, 0.5, 0.65, 0.5], [0, 0, 0.75, 0]],
  F: [[0, 0, 0, 1], [0, 1, 0.75, 1], [0, 0.5, 0.65, 0.5]],
  G: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0, 0.8, 0], [0.8, 0, 0.8, 0.45], [0.8, 0.45, 0.45, 0.45]],
  H: [[0, 0, 0, 1], [0.85, 0, 0.85, 1], [0, 0.5, 0.85, 0.5]],
  I: [[0.45, 0, 0.45, 1]],
  L: [[0, 1, 0, 0], [0, 0, 0.75, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.45, 0.3], [0.45, 0.3, 0.9, 1], [0.9, 1, 0.9, 0]],
  N: [[0, 0, 0, 1], [0, 1, 0.85, 0], [0.85, 0, 0.85, 1]],
  R: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0.8, 1, 0.8, 0.5], [0.8, 0.5, 0, 0.5], [0.35, 0.5, 0.85, 0]],
  S: [[0, 0, 0.8, 0], [0.8, 0, 0.8, 0.5], [0.8, 0.5, 0, 0.5], [0, 0.5, 0, 1], [0, 1, 0.8, 1]],
  T: [[0, 1, 0.9, 1], [0.45, 1, 0.45, 0]],
  U: [[0, 1, 0, 0], [0, 0, 0.85, 0], [0.85, 0, 0.85, 1]],
  '.': [[0.35, 0, 0.55, 0]],
};

/** One line of flat capitals held clear of the brick. */
function line(out, F, text, u0, u1, y0, height, weight) {
  const pitch = (u1 - u0) / text.length;
  [...text].forEach((c, i) => {
    for (const [a, b, e, f] of STROKES[c] ?? []) {
      const p = [u0 + (i + a * 0.78) * pitch, y0 + b * height],
        q = [u0 + (i + e * 0.78) * pitch, y0 + f * height];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const tu = ((q[0] - p[0]) / len) * (weight / 2),
        ty = ((q[1] - p[1]) / len) * (weight / 2);
      quad4(
        out,
        'trim',
        F.P(p[0] - tu + ty, p[1] - ty - tu, 0.05),
        F.P(q[0] + tu + ty, q[1] + ty - tu, 0.05),
        F.P(q[0] + tu - ty, q[1] + ty + tu, 0.05),
        F.P(p[0] - tu - ty, p[1] - ty + tu, 0.05),
        dark,
      );
    }
  });
}

/** Poster frame, name and hanging globe lamp on the west wall. */
function fittings(out, tier, F, at) {
  if (tier === 0) return;
  const [p0, p1] = poster.x.map(at);
  const [y1, y0] = poster.belowRoof.map((v) => ROOF - v);
  fbox(out, 'trim', F, p0, p1, y0, y1, -0.05, 0.08, sheet, { bottom: true });
  if (tier < 2) return;
  for (const [a, b, c, d] of [
    [p0 - 0.05, p1 + 0.05, y1, y1 + 0.05],
    [p0 - 0.05, p1 + 0.05, y0 - 0.05, y0],
    [p0 - 0.05, p0, y0, y1],
    [p1, p1 + 0.05, y0, y1],
  ])
    fbox(out, 'trim', F, a, b, c, d, -0.05, 0.12, dark, { bottom: true });
  const [l0, l1] = letters.x.map(at);
  line(out, F, 'ERNST BARLACH HAUS', l0, l1, ROOF - letters.nameBelowRoof, letters.nameHeight, 0.03);
  if (tier > 2)
    line(out, F, 'STIFTUNG HERMANN F. REEMTSMA', l0, l1, ROOF - letters.lineBelowRoof, letters.lineHeight, 0.018);
  const { x, reach, behind, rise, globeBelowRoof, radius } = lamp;
  const bend = (reach + behind) / 2,
    middle = frontZ + (reach - behind) / 2;
  const steps = tier > 2 ? 12 : 8;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / steps);
    return [x, ROOF + (rise - bend) + bend * Math.sin(t), middle + bend * Math.cos(t)];
  });
  const hang = ROOF - globeBelowRoof;
  tubePath(
    out,
    'trim',
    [[x, ROOF - PARAPET - 0.05, frontZ - behind], ...arc, [x, hang + radius, frontZ + reach]],
    0.028,
    steel,
    tier > 2 ? 6 : 4,
  );
  sphere(out, 'trim', [x, hang, frontZ + reach], [radius, radius, radius], globe, tier > 2 ? 14 : 8, tier > 2 ? 8 : 5);
}

/** Bowed glass roof over the former open court. */
function courtRoof(out, tier) {
  const { x, half, z0, z1, crown, spring } = court;
  const count = tier === 0 ? 4 : 10;
  const base = ROOF - (tier === 0 ? 0.1 : PARAPET + 0.05);
  const knots = Array.from({ length: count + 1 }, (_, i) => {
    const t = (2 * i) / count - 1;
    return [x + t * half, ROOF + spring + (crown - spring) * (1 - t * t)];
  });
  for (let i = 0; i < count; i++) {
    const [a, ya] = knots[i],
      [b, yb] = knots[i + 1];
    const color = i % 2 ? skyDeep : sky;
    quad4(out, 'glass', [a, ya, z1], [b, yb, z1], [b, yb, z0], [a, ya, z0], color);
    // Glazed ends; the outermost fields are triangles.
    const low = ROOF + spring;
    const field = (z, flip) => {
      const points = [[a, low, z], [b, low, z], ...(i < count - 1 ? [[b, yb, z]] : []), ...(i > 0 ? [[a, ya, z]] : [])];
      if (flip) points.reverse();
      if (points.length === 4) quad4(out, 'glass', ...points, skyDeep);
      else tri(out, 'glass', ...points, skyDeep);
    };
    field(z1, false);
    field(z0, true);
  }
  // Curb below the glass.
  const curb = [
    [x - half, z1],
    [x + half, z1],
    [x + half, z0],
    [x - half, z0],
  ];
  for (let i = 0; i < 4; i++) {
    const F = wallFace(curb[i], curb[(i + 1) % 4]);
    rect(out, 'trim', F, 0, F.length, base, ROOF + spring, 0, dark);
  }
  if (tier < 2) return;
  const lift = 0.02;
  const bays = 8;
  for (let j = 0; j <= bays; j++) {
    const z = z0 + ((z1 - z0) * j) / bays;
    for (let i = 0; i < count; i++)
      beam(out, 'trim', [knots[i][0], knots[i][1] + lift, z], [knots[i + 1][0], knots[i + 1][1] + lift, z], 0.09, 0.12, steel);
  }
  for (const [a, y] of knots) beam(out, 'trim', [a, y + lift, z0], [a, y + lift, z1], 0.07, 0.07, steel);
  if (tier < 3) return;
  for (const [a, y] of knots.slice(1, -1))
    for (const z of [z0, z1])
      beam(out, 'trim', [a, ROOF + spring, z], [a, y, z], 0.06, 0.08, steel);
}

function build(out, tier) {
  const pick = (list) => list.map((i) => (Array.isArray(i) ? i : outline[i]));
  block(out, tier, pick(wings.main), ROOF, { joint: pick(wings.southJoint), front: true });
  // The north wing leans on the rear wall of the main block, the south wing rises just above it.
  block(out, tier, pick(wings.north), NORTH, { joint: pick(wings.northJoint) });
  block(out, tier, pick(wings.south), SOUTH, { joint: pick(wings.southJoint), jointFoot: ROOF - PARAPET - 0.1 });
  const F = wallFace([outline[0][0], frontZ], [outline[9][0], frontZ]);
  const at = (x) => x - outline[0][0];
  platform(out, tier, F, at);
  fittings(out, tier, F, at);
  courtRoof(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
