/** The Poliedro: a white triangulated cap on four corners, with arched open sides over a concrete terrace. */
import shape from './exterior-fit.json' with { type: 'json' };
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.81 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.67, metallic: 0.09 },
  ribs: { graph: 'metal_painted', slot: 'trim', roughness: 0.73 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.84 },
  glass: {
    localRef: 'palette:#405855',
    name: 'shaded concourse glazing',
    slot: 'window',
    roughness: 0.4,
    metallic: 0.08,
    baseColorFactor: [0.21, 0.33, 0.36, 1],
  },
};
const colors = {
  plinth: [0.58, 0.57, 0.53],
  wall: [0.74, 0.73, 0.69],
  trim: [0.86, 0.86, 0.83],
  ribs: [0.95, 0.95, 0.94],
  glass: [0.5, 0.62, 0.68],
  shade: [0.3, 0.34, 0.36],
  roof: [
    [0.77, 0.78, 0.8],
    [0.72, 0.74, 0.76],
    [0.81, 0.82, 0.83],
  ],
};
const tau = 2 * Math.PI;
const degree = Math.PI / 180;
const top = 33;
const footing = -14;
// Underside, top and wall line of the terrace that runs round the arena below the dome.
const slab = [4.4, 5.3];
const inset = 3.2;
// Sphere through the crown and the four mapped corners. The arched sides follow from the plan.
const sphere = 97;
const heart = [0, top - sphere, 0];
const height = (r) => top - sphere + Math.sqrt(sphere * sphere - r * r);
const corners = [45, 140, 220, 315, 405];
// The mapped outline takes in the entrance terrace (335 to 25 degrees); the dome edge runs behind it.
const domeRim = shape.radius.slice();
[62.2, 61.1, 60.3, 59.7, 59.4, 59.3, 59.4, 59.7, 60.3, 61.1, 61.9].forEach((r, i) => {
  domeRim[(67 + i) % 72] = r;
});

function around(values, angle) {
  const index = ((((angle / tau) % 1) + 1) % 1) * values.length;
  const i = Math.floor(index);
  return values[i] + (values[(i + 1) % values.length] - values[i]) * (index - i);
}
const arc = (angle, radius, y) => [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const out3 = (p) => p.map((v, i) => (v - heart[i]) / sphere);

/** A triangle or quad that looks toward a direction. Repeated points are dropped. */
function face(out, slot, points, tint, toward) {
  let p = points.filter((a, i) => {
    const b = points[(i + 1) % points.length];
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 1e-4;
  });
  if (p.length < 3) return;
  let normal = normalFor(p[0], p[1], p[2]);
  if (dot(normal, toward) < 0) {
    p = p.toReversed();
    normal = normalFor(p[0], p[1], p[2]);
  }
  if (p.length === 4) quad(out, slot, p, normal, tint);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint,
    );
}

/** Angle on the rim for a share of its length; the four corners always hold a node. */
function nodeAngle(share, bands) {
  const total = 6 * bands;
  const at = corners.map((c) => Math.round(((c - 45) / 360) * total));
  const i = share * total;
  const s = Math.min(
    3,
    at.findIndex((_, k) => i < at[k + 1]),
  );
  return degree * (corners[s] + ((corners[s + 1] - corners[s]) * (i - at[s])) / (at[s + 1] - at[s]));
}
function dome(out, tier) {
  const bands = [6, 9, 13, 13][tier];
  const rings = [[[0, top, 0]]];
  for (let k = 1; k <= bands; k++) {
    const f = k / bands;
    rings.push(
      Array.from({ length: 6 * k }, (_, i) => {
        const angle = nodeAngle(i / (6 * k), bands);
        const r = f * (64 + f ** 3 * (around(domeRim, angle) - 64));
        return arc(angle, r, height(r));
      }),
    );
  }
  const panel = (points, shade) => {
    const tint = colors.roof[shade % 3];
    const up = out3(points[0]);
    if (tier < 2) return face(out, 'roof', points, tint, up);
    // Every panel folds inward behind its three struts.
    const c = [0, 1, 2].map((i) => (points[0][i] + points[1][i] + points[2][i]) / 3 - up[i] * 0.7);
    for (let i = 0; i < 3; i++) face(out, 'roof', [points[i], points[(i + 1) % 3], c], tint, up);
  };
  const strut = (a, b) => {
    const n = out3(a.map((v, i) => (v + b[i]) / 2));
    const d = b.map((v, i) => v - a[i]);
    const side = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]];
    const half = [0.42, 0.3, 0.24, 0.22][tier] / Math.hypot(...side);
    const at = (p, s, lift) => p.map((v, i) => v + side[i] * half * s + n[i] * lift);
    if (tier < 3)
      face(out, 'ribs', [at(a, -1, 0.2), at(b, -1, 0.2), at(b, 1, 0.2), at(a, 1, 0.2)], colors.ribs, n);
    else
      for (const s of [-1, 1])
        face(
          out,
          'ribs',
          [at(a, s, -0.05), at(b, s, -0.05), at(b, 0, 0.34), at(a, 0, 0.34)],
          colors.ribs,
          n.map((v, i) => v * 0.2 + side[i] * s * half),
        );
  };
  for (let k = 1; k <= bands; k++) {
    const outer = rings[k],
      inner = rings[k - 1];
    const o = (i) => outer[i % outer.length],
      q = (i) => inner[i % inner.length];
    for (let s = 0; s < 6; s++)
      for (let j = 0; j < k; j++) {
        const a = s * k + j,
          b = s * (k - 1) + j;
        panel([o(a), o(a + 1), q(b)], a + k);
        strut(q(b), o(a));
        if (tier) strut(o(a), o(a + 1));
        if (j === k - 1) continue;
        panel([q(b), q(b + 1), o(a + 1)], a + k + 1);
        strut(q(b), o(a + 1));
      }
  }
}

/** Edge arch, soffit, glazing, terrace and concourse, one rim piece at a time. */
function sides(out, tier) {
  const bands = [6, 9, 13, 13][tier];
  const nodes = Array.from({ length: 6 * bands + 1 }, (_, i) => {
    const angle = nodeAngle((i % (6 * bands)) / (6 * bands), bands);
    const r = around(domeRim, angle);
    return { angle, r, y: height(r), wall: r - inset, crown: height(r - inset) - 0.9, edge: around(shape.radius, angle) };
  });
  const drop = 0.9;
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i];
    const middle = arc((a.angle + (b.angle < a.angle ? b.angle + tau : b.angle)) / 2, 1, 0);
    const down = [0, -1, 0];
    face(out, 'ribs', [arc(a.angle, a.r, a.y + 0.2), arc(b.angle, b.r, b.y + 0.2), arc(b.angle, b.r, b.y - drop), arc(a.angle, a.r, a.y - drop)], colors.ribs, middle);
    if (tier)
      face(out, 'wall', [arc(a.angle, a.r, a.y - drop), arc(b.angle, b.r, b.y - drop), arc(b.angle, b.wall, b.crown), arc(a.angle, a.wall, a.crown)], colors.wall, down);
    const stripe = (slot, low, high, tint) => {
      const at = (n, y) => arc(n.angle, n.wall, Math.min(y, n.crown));
      face(out, slot, [at(a, low), at(b, low), at(b, high), at(a, high)], tint, middle);
    };
    if (tier) {
      stripe('base', footing, 0.1, colors.plinth);
      stripe('glass', 0.1, 3.5, colors.shade);
      stripe('wall', 3.5, slab[1], colors.wall);
    } else stripe('wall', footing, slab[1], colors.wall);
    stripe('glass', slab[1], 40, colors.glass);
    if (a.y - drop < slab[1] + 0.2 || b.y - drop < slab[1] + 0.2) continue;
    const e = (n, y) => arc(n.angle, n.edge, y),
      w = (n, y) => arc(n.angle, n.wall, y);
    face(out, 'trim', [e(a, slab[0]), e(b, slab[0]), e(b, slab[1]), e(a, slab[1])], colors.trim, middle);
    face(out, 'wall', [w(a, slab[1]), w(b, slab[1]), e(b, slab[1]), e(a, slab[1])], colors.wall, [0, 1, 0]);
    if (tier) face(out, 'wall', [w(a, slab[0]), w(b, slab[0]), e(b, slab[0]), e(a, slab[0])], colors.wall, down);
    if (!tier || (tier === 1 && i % 2)) continue;
    // Leaning struts carry the edge arch above the terrace; round piers carry the terrace.
    beam(out, 'ribs', arc(a.angle, a.r - 1.6, slab[1] - 0.1), arc(b.angle, b.r - 0.5, b.y - drop + 0.2), 0.42, 0.5, colors.ribs);
    if (i % 2 === 0) beam(out, 'trim', arc(a.angle, a.r - 0.8, footing + 4), arc(a.angle, a.r - 0.8, slab[0] + 0.1), 0.6, 0.6, colors.trim);
  }
  // Concrete abutments under the four corners of the cap.
  for (const c of corners.slice(0, 4)) {
    const angle = c * degree,
      r = around(domeRim, angle);
    const p = (along, side, y) => {
      const [x, , z] = arc(angle, along, 0);
      return [x + Math.cos(angle) * side, y, z - Math.sin(angle) * side];
    };
    const plan = [
      [r + 0.7, 2.6, height(r) + 0.1],
      [r + 0.7, -2.6, height(r) + 0.1],
      [r - 5.5, -4.4, height(r - 5.5) - 0.9],
      [r - 5.5, 4.4, height(r - 5.5) - 0.9],
    ];
    const outward = arc(angle, 1, 0);
    const across = [Math.cos(angle), 0, -Math.sin(angle)];
    const looks = [outward, across.map((v) => -v), outward.map((v) => -v), across];
    for (let i = 0; i < 4; i++) {
      if (i === 2) continue;
      const [m, k] = [plan[i], plan[(i + 1) % 4]];
      face(out, 'base', [p(m[0], m[1], footing), p(k[0], k[1], footing), p(...k), p(...m)], colors.plinth, looks[i]);
    }
    face(out, 'base', plan.map((v) => p(...v)), colors.wall, [0, 1, 0]);
  }
}

/** Two mapped footways reach the doors under the entrance terrace. */
function entry(out, tier) {
  const z = shape.entryWallZ,
    y = shape.entryThresholdLocal;
  if (tier) box(out, 'base', [-10, footing, z - 5], [10, y, z + 0.67], colors.plinth);
  box(out, 'glass', [-9.4, y, z - 4], [9.4, slab[0] + 0.1, z - 3.4], colors.shade);
  if (!tier) return;
  for (const x of [-9.4, -5.6, -1.9, 1.9, 5.6, 9.4])
    box(out, 'trim', [x - 0.25, y, z - 3.5], [x + 0.25, slab[0] + 0.05, z - 3], colors.trim);
  for (const link of shape.entryLinks) {
    const a = link.x - 1.64,
      b = link.x + 1.64;
    const deck = [
      [a, y, z + 0.6],
      [a, link.deckLocal, link.z],
      [b, link.deckLocal, link.z],
      [b, y, z + 0.6],
    ];
    face(out, 'base', deck, colors.trim, [0, 1, 0]);
    const low = ([u, v, w]) => [u, v - 0.4, w];
    face(out, 'base', [deck[1], deck[2], low(deck[2]), low(deck[1])], colors.plinth, [0, 0, 1]);
  }
}
function model(out, tier) {
  sides(out, tier);
  entry(out, tier);
  dome(out, tier);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
