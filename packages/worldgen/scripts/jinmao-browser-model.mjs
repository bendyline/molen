/** Jin Mao compact derivatives preserve twelve occupied setbacks, the eight-stage crown and four open entrance roofs. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { beam, cross, normalFor, radialRing } from './authored-structure-mesh.mjs';
import {
  cap,
  clockwise,
  face,
  grid as fullGrid,
  lerp,
  mappedCap,
  mappedSolid,
  partPlan,
  partsEvidence,
  ringAt,
  solidPlan,
} from './signature-tower-expansion-models.mjs';
import { tube } from './structure-mesh.mjs';
import { structureSourcePath } from './structure-source-paths.mjs';

/** Corners of a mapped roof: two at the tower wall, then the outer ones, in the same turn. */
function roofCorners(plan) {
  const near = plan
    .map((p, i) => [Math.hypot(...p), i])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 2)
    .map(([, i]) => i)
    .sort((a, b) => a - b);
  const start = near[1] - near[0] === 1 ? near[0] : near[1];
  return [0, 1, 2, 3].map((i) => plan[(start + i) % 4]);
}
function withLink(body, link) {
  const [w0, w1, o1, o0] = roofCorners(link);
  const at = (q) => body.findIndex((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.1);
  const [a, b] = [at(w0), at(w1)];
  if (a < 0 || b < 0) throw new Error('The link roof no longer meets the tower body');
  const [from, outer] = (a + 1) % body.length === b ? [a, [o0, o1]] : [b, [o1, o0]];
  return clockwise([...body.slice(0, from + 1), ...outer, ...body.slice(from + 1)]);
}

const map = JSON.parse(readFileSync(structureSourcePath('jin_mao_tower', 'map-frame.json'))),
  parts = partsEvidence('jin_mao_tower'),
  partOf = (id) =>
    partPlan(
      map,
      parts.find((part) => part.id === id),
    ),
  /** The mapped roof of the link to the podium in the west, which stays a closed block. */
  LINK = partOf(524263611),
  /** The street storey: the mapped tower body and the closed link. */
  BODY = withLink(partOf(188377486), LINK),
  /** The entrance roofs in the north, east and south: open underneath, ridge pointing outward. */
  PORCHES = [167061961, 167061956, 167061957].map(partOf),
  MEANS = {
    stone: [0.7011092892788303, 0.7011092892788303, 0.7011092892788303],
    metal: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
    glass: [1, 1, 1],
  },
  metal = [0.66, 0.7, 0.72];
function writer(out, far) {
  const tri = (s, p, c) => {
    p = p.map((v) => v.map(Math.fround));
    const a = p[1].map((v, i) => v - p[0][i]),
      b = p[2].map((v, i) => v - p[0][i]);
    if (Math.hypot(...cross(a, b)) < 1e-10) return;
    out.addTriangle(
      s,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      far ? c.map((v, i) => v * (MEANS[s]?.[i] ?? 1)) : c,
    );
  };
  return {
    addTriangle(s, _r, p, _n, _u, c) {
      tri(s, p, c);
    },
    addQuad(s, _r, p, _n, _u, c) {
      tri(s, p.slice(0, 3), c);
      tri(s, [p[0], p[2], p[3]], c);
    },
    addConvexPolygon(s, _r, p, _n, _u, c) {
      for (let i = 1; i < p.length - 1; i++) tri(s, [p[0], p[i], p[i + 1]], c);
    },
  };
}

function jinMaoPlan(radius, tier) {
  // Eight corner facets, with a shallow projecting rib on each corner.
  const plan = [];
  for (let side = 0; side < 8; side++) {
    const a = (-side * Math.PI) / 4;
    for (const [delta, r] of tier < 2
      ? [[0, radius]]
      : [
          [0.17, radius * 0.91],
          [0.065, radius],
          [0, radius * 1.024],
          [-0.065, radius],
          [-0.17, radius * 0.91],
        ])
      plan.push([Math.cos(a + delta) * r, Math.sin(a + delta) * r]);
  }
  return clockwise(plan);
}

const PORCH_STEEL = [0.66, 0.69, 0.7],
  PORCH_JOINT = [0.27, 0.3, 0.33],
  PORCH_GLASS = [0.4, 0.48, 0.5],
  PIER = [0.7, 0.69, 0.66];
/** An entrance roof: a barrel vault on two outer piers, open underneath and in front. */
function porch(out, plan, tier) {
  const [w0, w1, o1, o0] = roofCorners(plan);
  const at = (s, v, y) => {
    const p = lerp(lerp(w0, w1, s), lerp(o0, o1, s), v);
    return [p[0], y, p[1]];
  };
  /** A quad that faces the direction `up`. */
  const quad = (slot, p, up, color) => {
    const n = normalFor(p[0], p[1], p[2]);
    face(out, slot, n[0] * up[0] + n[1] * up[1] + n[2] * up[2] < 0 ? p.toReversed() : p, color);
  };
  const width = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]),
    outward = at(0.5, 1, 0).map((v, k) => v - at(0.5, 0, 0)[k]),
    inward = outward.map((n) => -n),
    rise = 3.5,
    radius = (width * width) / 8 / rise + rise / 2,
    arch = (s, y) => y + rise - radius + Math.sqrt(radius ** 2 - ((s - 0.5) * width) ** 2),
    steps = [3, 6, 6, 12][tier],
    bays = [1, 1, 4, 14][tier],
    LOW = 8,
    TOP = 8.35;
  for (let i = 0; i < steps; i++) {
    const s0 = i / steps,
      s1 = (i + 1) / steps,
      // The middle third is glazed; the sides are metal panels.
      glazed = Math.abs(i + 0.5 - steps / 2) < steps / 6;
    const strip = (slot, v0, v1, y, up, color) =>
      quad(
        slot,
        [
          at(s0, v0, arch(s0, y)),
          at(s1, v0, arch(s1, y)),
          at(s1, v1, arch(s1, y)),
          at(s0, v1, arch(s0, y)),
        ],
        up,
        color,
      );
    strip('metal', 0, 1, LOW, [0, -1, 0], PORCH_STEEL);
    // Dark joints cross the vault between the panels.
    const joint = bays > 1 ? 0.18 / bays : 0;
    for (let j = 0; j < bays; j++) {
      strip(
        glazed ? 'glass' : 'metal',
        j / bays,
        (j + 1) / bays - joint,
        TOP,
        [0, 1, 0],
        glazed ? PORCH_GLASS : PORCH_STEEL,
      );
      if (joint)
        strip('metal', (j + 1) / bays - joint, (j + 1) / bays, TOP, [0, 1, 0], PORCH_JOINT);
    }
    const [y0, y1, z0, z1] = [arch(s0, LOW), arch(s1, LOW), arch(s0, TOP), arch(s1, TOP)];
    quad(
      'metal',
      [at(s0, 1, y0), at(s1, 1, y1), at(s1, 1, z1), at(s0, 1, z0)],
      outward,
      PORCH_JOINT,
    );
    // The end at the tower wall is closed above the street storey.
    for (const up of tier > 0 ? [outward, inward] : [outward])
      quad(
        'glass',
        [at(s0, 0, LOW), at(s1, 0, LOW), at(s1, 0, z1), at(s0, 0, z0)],
        up,
        [0.2, 0.29, 0.34],
      );
  }
  for (const s of [0, 1]) {
    const side = at(s, 0.5, 0).map((v, k) => v - at(1 - s, 0.5, 0)[k]);
    quad('metal', [at(s, 0, LOW), at(s, 1, LOW), at(s, 1, TOP), at(s, 0, TOP)], side, PORCH_JOINT);
  }
  // Two piers under the outer corners, square to the roof; the drives run between them and the tower.
  const [ds, dv] = [0.65 / width, 0.65 / Math.hypot(...outward)];
  for (const s of [0.045, 0.955]) {
    const foot = [
      [s - ds, 0.92 - dv],
      [s + ds, 0.92 - dv],
      [s + ds, 0.92 + dv],
      [s - ds, 0.92 + dv],
    ].map(([u, v]) => [at(u, v, 0)[0], at(u, v, 0)[2]]);
    mappedSolid(out, tier === 0 ? 'metal' : 'stone', clockwise(foot), 0, 8.1, PIER);
  }
  if (tier < 1) return;
  for (const s of [0.02, 0.98])
    beam(out, 'metal', at(s, 0, 8), at(s, 0.99, 8), 0.5, 0.6, PORCH_JOINT);
  if (tier < 3) return;
  // Arched steel ribs under the vault, from edge beam to edge beam.
  for (let j = 2; j < bays; j += 3)
    for (let i = 0; i < steps; i++) {
      const [a, b] = [i, i + 1].map((k) => 0.02 + (0.96 * k) / steps),
        v = (j - 0.09) / bays;
      beam(out, 'metal', at(a, v, arch(a, 7.9)), at(b, v, arch(b, 7.9)), 0.25, 0.3, PORCH_JOINT);
    }
}
/** Two long skylights on the flat roof of the link to the podium. */
function linkSkylights(out) {
  const [w0, w1, o1, o0] = roofCorners(LINK);
  for (const s of [0.3, 0.7]) {
    const [a, b] = [0.12, 0.9].map((v) => lerp(lerp(w0, w1, s), lerp(o0, o1, s), v));
    beam(out, 'glass', [a[0], 8.1, a[1]], [b[0], 8.1, b[1]], 4, 1, PORCH_GLASS);
  }
}

function build(target, tier) {
  const out = writer(target, tier === 0);
  const grid = (o, p, color, dx, dy, frame, fc) =>
    fullGrid(
      o,
      p,
      color,
      dx * [30, 12, 5, 1][tier],
      dy * [20, 8, 4, 1][tier],
      tier === 0 ? 0 : frame,
      fc,
    );
  function glazedOutline(o, p, lo, hi, dy, color, fc, fr) {
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.04) continue;
      grid(
        o,
        [
          [a[0], lo, a[1]],
          [b[0], lo, b[1]],
          [b[0], hi, b[1]],
          [a[0], hi, a[1]],
        ],
        color,
        1.6,
        dy,
        fr,
        fc,
      );
    }
  }
  function bandPlan(o, p, y, h, depth, color, slot = 'metal') {
    if (tier === 0) return;
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.04) continue;
      const n = [(a[1] - b[1]) / len, (b[0] - a[0]) / len];
      face(
        o,
        slot,
        [
          [a[0] + n[0] * depth, y, a[1] + n[1] * depth],
          [b[0] + n[0] * depth, y, b[1] + n[1] * depth],
          [b[0] + n[0] * depth, y + h, b[1] + n[1] * depth],
          [a[0] + n[0] * depth, y + h, a[1] + n[1] * depth],
        ],
        color,
      );
    }
  }
  solidPlan(out, 'stone', BODY, 0, 0.55, [0.54, 0.53, 0.5]);
  glazedOutline(out, BODY, 0.55, 8, 3.7, [0.2, 0.29, 0.34], metal, 0.1);
  mappedCap(out, 'metal', BODY, 8, [0.54, 0.57, 0.57]);
  for (const plan of PORCHES) porch(out, plan, tier);
  if (tier > 0) linkSkylights(out);
  const counts = [16, 14, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1];
  let y = 8;
  for (let zone = 0; zone < counts.length; zone++) {
    const height = counts[zone] * (332.1 / 88),
      r = 32.8 - zone * 1.18,
      plan = jinMaoPlan(r, tier),
      y1 = y + height;
    // The shaft overhangs the notches of the street storey by up to a meter and is closed below.
    const drop = zone === 0 ? 0.1 : 0;
    if (drop && tier > 0) cap(out, 'metal', ringAt(plan, y - drop), [0.54, 0.57, 0.57], true);
    glazedOutline(
      out,
      plan,
      y - drop,
      y1,
      332.1 / 88 + drop / 10,
      [0.39, 0.46, 0.48],
      [0.67, 0.7, 0.69],
      0.075,
    );
    for (let floor = 1; floor <= counts[zone]; floor += [100, 8, 6, 1][tier])
      bandPlan(out, plan, y + floor * (332.1 / 88), 0.14, 0.22, [0.66, 0.69, 0.69], 'metal');
    cap(out, 'metal', ringAt(plan, y1), [0.55, 0.59, 0.59]);
    for (let i = 0; i < 8; i++) {
      const a = (-i * Math.PI) / 4;
      const p = [Math.cos(a) * (r + 0.38), y + 0.1, Math.sin(a) * (r + 0.38)],
        q = [p[0], y1 + 0.26, p[2]];
      if (tier > 1) beam(out, 'metal', p, q, 0.46, 0.52, [0.78, 0.8, 0.78]);
    }
    for (const dy of tier === 0 ? [] : tier === 1 ? [0.15] : [-0.35, 0.15, 0.65])
      bandPlan(out, plan, y1 + dy, 0.16, 0.5, [0.74, 0.76, 0.73], 'metal');
    y = y1;
  }
  const crown = [
    [340.1, 19.82],
    [346, 18],
    [355, 17],
    [365, 13.8],
    [375, 11.7],
    [386, 8.7],
    [397, 5.8],
    [407, 3.1],
    [415, 1.3],
  ];
  for (let j = 1; j < crown.length; j++) {
    const [a, r] = crown[j - 1],
      [b, s] = crown[j];
    const lower = radialRing(a, r, r, 8),
      shoulder = radialRing(b - 1.1, r * 0.985, r * 0.985, 8),
      upper = radialRing(b, s, s, 8),
      // The projecting course: a closed ring with mitered corners, 1.45 m in front of the glass.
      edge = r * 0.985 + 1.45 / Math.cos(Math.PI / 8),
      lip = (h) => radialRing(h, edge, edge, 8),
      course = [
        [shoulder, upper],
        [shoulder, lip(b - 0.4), upper],
        [shoulder, lip(b - 0.4), upper],
        [shoulder, lip(b - 1.1), lip(b - 0.4), upper],
      ][tier];
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8;
      grid(
        out,
        [lower[i], lower[k], shoulder[k], shoulder[i]],
        [0.39, 0.47, 0.48],
        1.8,
        1.8,
        0.12,
        [0.77, 0.78, 0.74],
      );
      for (let c = 1; c < course.length; c++)
        face(
          out,
          'metal',
          [course[c - 1][i], course[c - 1][k], course[c][k], course[c][i]],
          c === course.length - 1 ? [0.75, 0.77, 0.72] : [0.79, 0.8, 0.76],
        );
      if (tier > 1) beam(out, 'metal', lower[i], shoulder[i], 0.55, 0.65, [0.8, 0.81, 0.77]);
      if (tier > 1) beam(out, 'metal', lower[i], shoulder[k], 0.18, 0.18, [0.71, 0.74, 0.73]);
    }
    cap(out, 'metal', upper, [0.58, 0.62, 0.6]);
  }
  tube(out, 'metal', [0, 414.6, 0], [0, 420.5, 0], 0.28, [0.78, 0.79, 0.74], tier < 3 ? 6 : 16);
}

export const buildJinmaoSkyline = (o) => build(o, 0),
  buildJinmaoDistrict = (o) => build(o, 1),
  buildJinmaoStreet = (o) => build(o, 2),
  buildJinmaoCloseup = (o) => build(o, 3);
