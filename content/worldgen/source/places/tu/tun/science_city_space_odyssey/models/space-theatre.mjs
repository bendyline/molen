/**
 * Space Theatre of Science City, Kolkata: the banded dome, the low pavilion whose roof swings up
 * beside it, the open porch toward the Dynamotion Hall, and the red parabolic arch on slanting
 * struts in the north garden. Every height comes from cameras solved against the mapped outline:
 * reference-rights/open-review.md.
 */
import site from '../site-reference.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  masonry: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.08 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.12 },
};

const buff = rgb('d6b8a2');
const stripe = rgb('9a5a48');
const cream = rgb('dcb68e');
const panel = rgb('cfa67c');
const plinth = rgb('a9835f');
const fascia = rgb('cb7d58');
const roofing = rgb('82766c');
const vault = rgb('d9d2c4');
const arch = rgb('cc563c');
const footing = rgb('b0a596');
const glazing = rgb('3c3e3d');
const shade = rgb('4a4038');

const tau = 2 * Math.PI;
const FOUND = -1.45;

// The dome: a sphere on the mapped 31 m circle, its centre above the ground.
const RADIUS = 15.7;
const CENTRE = 5.44;
// The bands lie around an axis that leans 19.7 degrees toward the garden.
const LEAN = 0.344;
const sinLean = Math.sin(LEAN);
const cosLean = Math.cos(LEAN);
const degrees = Math.PI / 180;
const bands = [
  [13.4 * degrees, 15.2 * degrees],
  [47.4 * degrees, 49.2 * degrees],
];

// Roof height by distance north of the dome centre: low wings, a swinging rise, the flat roof, a
// lower strip and the roof of the porch.
const WING = 4.35;
const FLAT = 8;
const STRIP = 7.25;
const PORCH = 5.95;
const stripStart = -28.9;
const porchStart = -35;
const rise = [
  [10.03, WING],
  [8.36, 4.87],
  [6.95, 5.5],
  [5.3, 6.5],
  [4.1, 7.25],
  [3.1, 7.7],
  [1.7, FLAT],
];

// The two sides of the mapped outline: west (+X) from the garden to the south, then east back to
// the garden, so that the outside always lies on the same hand.
const outline = site.outlineMeters;
const west = [outline[6], outline[5], outline[4], outline[3], outline[2]];
const east = [outline[1], outline[0], outline[16], outline[15], outline[14], outline[13]];

function roofAt(z) {
  if (z >= rise[0][0]) return WING;
  for (let i = 1; i < rise.length; i++) {
    const [z1, h1] = rise[i];
    const [z0, h0] = rise[i - 1];
    if (z >= z1) return h1 + ((h0 - h1) * (z - z1)) / (z0 - z1);
  }
  return FLAT;
}

const face = (out, slot, points, color) => {
  const normal = normalFor(points[0], points[1], points[2]);
  quad(out, slot, points, normal, color);
};

function onDome(theta, phi) {
  const radial = Math.cos(phi);
  const side = radial * Math.sin(theta);
  return [
    RADIUS * radial * Math.cos(theta),
    CENTRE + RADIUS * (Math.sin(phi) * cosLean - side * sinLean),
    RADIUS * (Math.sin(phi) * sinLean + side * cosLean),
  ];
}

function domePanel(out, corners, color) {
  // Keep what stands above the foundation, and leave out what the pavilion hides.
  const kept = [];
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % corners.length];
    if (a[1] > FOUND) kept.push(a);
    if (a[1] > FOUND === b[1] > FOUND) continue;
    const t = (FOUND - a[1]) / (b[1] - a[1]);
    kept.push(a.map((value, axis) => value + (b[axis] - value) * t));
  }
  if (kept.length < 3) return;
  if (kept.every(([, y, z]) => z < 9.5 && y < roofAt(z) - 0.6)) return;
  for (let i = 1; i < kept.length - 1; i++) {
    const points = [kept[0], kept[i], kept[i + 1]];
    const [u, v] = points.slice(1).map((point) => point.map((value, k) => value - points[0][k]));
    const cross = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    if (Math.hypot(...cross) <= 0.0001) continue;
    out.addTriangle(
      'masonry',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

function dome(out, detail) {
  const sides = [18, 36, 72][detail];
  const rows = [7, 13, 24][detail];
  const bottom = -46 * degrees;
  const top = 87 * degrees;
  const levels = [...bands.flat()];
  for (let i = 0; i <= rows; i++) {
    const phi = bottom + ((top - bottom) * i) / rows;
    if (!bands.some(([lo, hi]) => phi > lo - 0.035 && phi < hi + 0.035)) levels.push(phi);
  }
  levels.sort((a, b) => a - b);
  for (let i = 0; i < sides; i++) {
    const a = (-tau * i) / sides;
    const b = (-tau * (i + 1)) / sides;
    for (let j = 0; j < levels.length - 1; j++) {
      const lo = levels[j];
      const hi = levels[j + 1];
      const banded = bands.some(([start, finish]) => start === lo && finish === hi);
      domePanel(
        out,
        [onDome(a, lo), onDome(b, lo), onDome(b, hi), onDome(a, hi)],
        banded ? stripe : buff,
      );
    }
  }
  // The dark disc that marks the axis.
  const pole = Array.from({ length: sides }, (_, i) => onDome((-tau * i) / sides, top));
  out.addConvexPolygon(
    'masonry',
    'palette:#ffffff',
    pole,
    [0, cosLean, sinLean],
    ([x, , z]) => [x, z],
    stripe,
  );
  if (detail === 0) return;
  // Low kerb at the foot of the dome between the two wings.
  const steps = detail === 2 ? 20 : 10;
  const from = Math.atan2(10.2, 12);
  const to = Math.PI - Math.atan2(11.1, 11.35);
  const foot = (i, r, y) => {
    const angle = from + ((to - from) * i) / steps;
    return [r * Math.cos(angle), y, r * Math.sin(angle)];
  };
  for (let i = 0; i < steps; i++) {
    const j = i + 1;
    face(out, 'masonry', [foot(j, 15.95, FOUND), foot(i, 15.95, FOUND), foot(i, 15.95, 0.95), foot(j, 15.95, 0.95)], cream);
    face(out, 'masonry', [foot(j, 15.95, 0.95), foot(i, 15.95, 0.95), foot(i, 14.9, 0.95), foot(j, 14.9, 0.95)], cream);
  }
}

/** Outline side with a point at every change of the roof, each as [x, z, roof height]. */
function stations(side, detail) {
  const cuts = (detail === 0 ? [rise[0], rise[2], rise[4], rise[6]] : rise).map(([z]) => z);
  const points = [];
  for (let i = 0; i < side.length; i++) {
    const [x, z] = side[i];
    points.push([x, z, roofAt(z)]);
    if (i + 1 === side.length) break;
    const [x1, z1] = side[i + 1];
    const between = [...cuts, stripStart, porchStart]
      .filter((cut) => (cut - z) * (cut - z1) < -1e-6)
      .sort((a, b) => (z1 > z ? a - b : b - a));
    for (const cut of between) points.push([x + ((x1 - x) * (cut - z)) / (z1 - z), cut, roofAt(cut)]);
  }
  return points;
}

/** Height of the wall between two stations south of the rise, where the roof steps. */
function stepped(a, b) {
  const middle = (a[1] + b[1]) / 2;
  if (middle > stripStart) return [a[2], b[2]];
  const height = middle > porchStart ? STRIP : PORCH;
  return [height, height];
}

/** Points of a run moved sideways by `d` (outward positive), mitred at the corners. */
function offset(points, d) {
  return points.map(([x, z], i) => {
    const normals = [];
    for (const [p, q] of [
      [points[i - 1], points[i]],
      [points[i], points[i + 1]],
    ]) {
      if (!p || !q) continue;
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      normals.push([-(q[1] - p[1]) / length, (q[0] - p[0]) / length]);
    }
    const [n, m] = [normals[0], normals.at(-1)];
    const k = 1 + n[0] * m[0] + n[1] * m[1];
    return [x + (d * (n[0] + m[0])) / k, z + (d * (n[1] + m[1])) / k];
  });
}

function wallRun(out, points, detail) {
  const outside = offset(points, 0.06);
  const inside = offset(points, -0.42);
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const [ha, hb] = stepped(a, b);
    const porch = (a[1] + b[1]) / 2 < porchStart;
    const wall = (y0, y1, z0, z1, color, slot = 'masonry') =>
      face(out, slot, [[a[0], y0, a[1]], [b[0], y1, b[1]], [b[0], z1, b[1]], [a[0], z0, a[1]]], color);
    // The porch is open below its deep fascia; its columns and back wall are drawn by porch().
    if (porch) wall(4, 4, ha, hb, cream);
    else {
      wall(FOUND, FOUND, 0.3, 0.3, plinth);
      wall(0.3, 0.3, ha, hb, cream);
    }
    // Terracotta coping: outer face, top, and the parapet's inner face down to the roof.
    const strip = (p, q, y0, y1, r, s, y2, y3) =>
      face(out, 'frame', [[p[0], y0, p[1]], [q[0], y1, q[1]], [s[0], y3, s[1]], [r[0], y2, r[1]]], fascia);
    const [oa, ob, ia, ib] = [outside[i], outside[i + 1], inside[i], inside[i + 1]];
    strip(oa, ob, ha - 0.42, hb - 0.42, oa, ob, ha + 0.02, hb + 0.02);
    strip(oa, ob, ha + 0.02, hb + 0.02, ia, ib, ha + 0.02, hb + 0.02);
    if (detail > 0) {
      strip(ib, ia, hb - 0.4, ha - 0.4, ib, ia, hb + 0.02, ha + 0.02);
      strip(a, b, ha - 0.42, hb - 0.42, oa, ob, ha - 0.42, hb - 0.42);
    }
  }
}

/** Roof between the two sides, cut along lines of equal height. The dome covers its middle. */
function roofs(out, detail) {
  const drop = 0.32;
  for (const [side, sign] of [
    [stations(west, detail), 1],
    [stations(east, detail).reverse(), -1],
  ]) {
    // `side` runs from the garden to the south.
    const [inner, tip] = side;
    const level = side.findIndex(([, z], i) => i > 1 && z <= inner[1] + 1e-9);
    const slab = (points, color) =>
      face(out, 'roof', sign < 0 ? points : [...points].reverse(), color);
    // Tip of the wing in front of the line through its inner corner.
    const next = side[2];
    const t = (inner[1] - tip[1]) / (next[1] - tip[1]);
    const cut = level < 0 ? next : [tip[0] + (next[0] - tip[0]) * t, inner[1]];
    const corners = [inner, tip, cut].map(([x, z]) => [x, WING - drop, z]);
    if (sign < 0) corners.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      corners,
      [0, 1, 0],
      corners.map(([x, , z]) => [x, z]),
      roofing,
    );
    const run = [cut, ...side.slice(2).filter(([, z]) => z < inner[1] - 1e-6)];
    // Both halves meet on the slanting south edge.
    const [w, e] = [west.at(-1), east[0]];
    const seam = w[1] + ((e[1] - w[1]) * w[0]) / (w[0] - e[0]);
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b] = [run[i], run[i + 1]];
      const [ha, hb] = stepped([a[0], a[1], roofAt(a[1])], [b[0], b[1], roofAt(b[1])]);
      slab(
        [
          [0, ha - drop, a[1]],
          [0, hb - drop, i + 2 === run.length ? seam : b[1]],
          [b[0], hb - drop, b[1]],
          [a[0], ha - drop, a[1]],
        ],
        a[1] > 1.8 && a[1] < 10.1 ? vault : roofing,
      );
    }
  }
}

/** Marks on an outline side at a distance along it, `d` in front of the wall. */
function wallMarks(out, side, sign) {
  const run = sign > 0 ? side.slice(1) : side.slice(0, -1).reverse();
  const at = (s, y, d) => {
    let rest = s;
    for (let i = 0; i + 1 < run.length; i++) {
      const [p, q] = [run[i], run[i + 1]];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (rest <= length || i + 2 === run.length) {
        const u = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
        return [p[0] + u[0] * rest - sign * u[1] * d, y, p[1] + u[1] * rest + sign * u[0] * d];
      }
      rest -= length;
    }
  };
  // `inset` narrows the upper edge on both sides; a negative one widens it.
  return (slot, s0, s1, y0, y1, d, color, inset = 0) => {
    const points = [at(s0, y0, d), at(s1, y0, d), at(s1 - inset, y1, d), at(s0 + inset, y1, d)];
    face(out, slot, sign > 0 ? points : points.reverse(), color);
  };
}

function openings(out, detail) {
  for (const [side, sign] of [
    [west, 1],
    [east, -1],
  ]) {
    const mark = wallMarks(out, side, sign);
    // Five slits in the wing, twelve above and five wide bays below in the long wall.
    const slits = sign > 0 ? [1.75, 2.75, 3.75, 4.75, 5.75] : [0.7, 1.5, 2.3, 3.1, 3.9];
    if (detail === 2) {
      for (const s of slits) mark('glass', s - 0.2, s + 0.2, 1.45, 3.35, 0.05, glazing);
      for (let i = 0; i < 12; i++) {
        const s = 20.4 + i * 1.517;
        mark('glass', s - 0.24, s + 0.24, 4.9, 7.2, 0.05, glazing);
      }
    } else {
      mark('glass', slits[0], slits[4], 1.75, 3.05, 0.05, shade);
      for (let i = 0; i < 4; i++) mark('glass', 20.2 + i * 4.55, 23.7 + i * 4.55, 5.2, 6.9, 0.05, shade);
    }
    for (let i = 0; i < 5; i++) {
      const s = 19.75 + i * 6.1;
      mark('masonry', s, s + 4.25, 0.45, 3.45, 0.05, panel);
      mark('glass', s, s + 4.25, 3.45, 3.88, 0.06, glazing);
      if (detail === 2) mark('glass', s + 4.9, s + 5.25, 1.4, 3.85, 0.05, glazing);
    }
    // Round window where the roof swings up.
    const middle = 11.16;
    const n = detail === 2 ? 10 : 4;
    const corner = (i) => ((i + 0.5) / n - 0.5) * Math.PI;
    for (let i = 0; i + 1 < n; i++) {
      const [y0, y1] = [i, i + 1].map((k) => 5.15 + 0.95 * Math.sin(corner(k)));
      const [w0, w1] = [i, i + 1].map((k) => 0.95 * Math.cos(corner(k)));
      mark('glass', middle - w0, middle + w0, y0, y1, 0.05, glazing, w0 - w1);
    }
    if (detail === 2) {
      for (const s of [-0.38, 0.28]) mark('frame', middle + s, middle + s + 0.1, 4.4, 5.9, 0.09, vault);
      mark('frame', middle - 0.8, middle + 0.8, 5.5, 5.6, 0.09, vault);
    }
  }
  // Dark opening in the end of each wing beside the dome.
  for (const [p, q] of [
    [west[0], west[1]],
    [east.at(-2), east.at(-1)],
  ]) {
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const u = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
    const at = (s, y) => [p[0] + u[0] * s - u[1] * 0.05, y, p[1] + u[1] * s + u[0] * 0.05];
    const [a, b] = [length * 0.24, length * 0.76];
    face(out, 'glass', [at(a, 0.5), at(b, 0.5), at(b, 3.5), at(a, 3.5)], shade);
  }
}

/** Open porch between the theatre and the Dynamotion Hall. */
function porch(out, detail) {
  const south = [west.at(-1), east[0]];
  const along = (side, z) => {
    const [a, b] = side;
    return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
  };
  const westSide = [west.at(-2), west.at(-1)];
  const eastSide = [east[1], east[0]];
  const end = (x) => south[0][1] + ((south[1][1] - south[0][1]) * (x - south[0][0])) / (south[1][0] - south[0][0]);
  const depth = 5;
  // Walls above the porch roof where the taller parts end.
  const riser = (z, y0, y1) =>
    face(
      out,
      'masonry',
      [[along(westSide, z), y0, z], [along(eastSide, z), y0, z], [along(eastSide, z), y1, z], [along(westSide, z), y1, z]],
      cream,
    );
  riser(stripStart, STRIP - 0.4, FLAT);
  riser(porchStart, PORCH - 0.4, STRIP);
  // South end toward the hall, up to the porch roof.
  face(
    out,
    'masonry',
    [[south[0][0], FOUND, south[0][1]], [south[1][0], FOUND, south[1][1]], [south[1][0], PORCH, south[1][1]], [south[0][0], PORCH, south[0][1]]],
    cream,
  );
  // Its upper edge seen from the roof.
  face(
    out,
    'frame',
    [[south[1][0], PORCH - 0.4, south[1][1]], [south[0][0], PORCH - 0.4, south[0][1]], [south[0][0], PORCH, south[0][1]], [south[1][0], PORCH, south[1][1]]],
    fascia,
  );
  for (const [side, sign] of [
    [westSide, 1],
    [eastSide, -1],
  ]) {
    const x = (z) => along(side, z);
    const zEnd = end(x(-47)) + 0.01;
    const inner = (z) => x(z) - sign * depth;
    const turned = (slot, points, color) => face(out, slot, sign > 0 ? points : points.reverse(), color);
    // Back wall with doors, floor, ceiling and the two ends.
    turned('masonry', [[inner(porchStart), FOUND, porchStart], [inner(zEnd), FOUND, zEnd], [inner(zEnd), 4, zEnd], [inner(porchStart), 4, porchStart]], panel);
    turned('glass', [[inner(-37) + sign * 0.06, 0.12, -37], [inner(-45) + sign * 0.06, 0.12, -45], [inner(-45) + sign * 0.06, 3.2, -45], [inner(-37) + sign * 0.06, 3.2, -37]], glazing);
    turned('masonry', [[inner(porchStart), 0.1, porchStart], [x(porchStart), 0.1, porchStart], [x(zEnd), 0.1, zEnd], [inner(zEnd), 0.1, zEnd]], footing);
    turned('masonry', [[x(porchStart), FOUND, porchStart], [x(zEnd), FOUND, zEnd], [x(zEnd), 0.1, zEnd], [x(porchStart), 0.1, porchStart]], plinth);
    turned('masonry', [[x(porchStart), 4, porchStart], [inner(porchStart), 4, porchStart], [inner(zEnd), 4, zEnd], [x(zEnd), 4, zEnd]], shade);
    turned('masonry', [[x(porchStart), FOUND, porchStart], [inner(porchStart), FOUND, porchStart], [inner(porchStart), 4, porchStart], [x(porchStart), 4, porchStart]], cream);
    turned('masonry', [[inner(zEnd), FOUND, zEnd], [x(zEnd), FOUND, zEnd], [x(zEnd), 4, zEnd], [inner(zEnd), 4, zEnd]], cream);
    // Piers at both ends and a column between the two openings.
    const piers = detail === 0 ? [[-40.6, -41.4]] : [[porchStart - 0.02, -36.4], [-40.6, -41.4], [-46.4, zEnd + 0.02]];
    for (const [z0, z1] of piers) {
      const [low, high] = [Math.min(x(z0) - sign * 0.7, x(z0) - sign * 0.01), Math.max(x(z0) - sign * 0.7, x(z0) - sign * 0.01)];
      box(out, 'masonry', [low, 0.1, Math.min(z0, z1)], [high, 4, Math.max(z0, z1)], cream);
    }
  }
}

// The arch is a parabola in a plane that leans back over the garden; apex and curve from the
// solved cameras. `t` runs across it in metres from its axis, two metres west of the dome centre.
const AXIS = 2;
const archPoint = (t) => [AXIS + t, 28.1 - 0.04118 * t * t, 44.4 - 0.045 * t * t];

function gardenArch(out, detail) {
  const reach = Math.sqrt(28.4 / 0.04118);
  const count = [14, 28, 56][detail];
  const curve = Array.from({ length: count + 1 }, (_, i) => archPoint(((2 * i) / count - 1) * reach));
  const sides = detail === 2 ? 6 : 4;
  tubePath(out, 'frame', curve, detail === 0 ? 0.2 : 0.15, arch, sides, false);
  const foot = ([x, , z]) =>
    box(out, 'masonry', [x - 0.4, -0.95, z - 0.4], [x + 0.4, 0.16, z + 0.4], footing);
  // The ends meet the ground 0.3 m above their hidden last point.
  const ground = Math.sqrt(28.0 / 0.04118);
  for (const end of [archPoint(-ground), archPoint(ground)]) if (detail > 0) foot(end);
  // Pairs of struts stand on two lines around the dome.
  const pairs = [[0, [0, 31.8], [0, 22.5]]];
  for (const s of [-1, 1])
    pairs.push(
      [s * 11.6, [s * 9.6, 29.6], [s * 6.8, 21.5]],
      [s * 19, [s * 17.5, 25.3], [s * 13.6, 19.6]],
      [s * 23.2, [s * 20.6, 16.6], [s * 19.1, 14.1]],
    );
  for (const [t, ...feet] of pairs) {
    const head = archPoint(t);
    for (const [x, z] of feet) {
      tube(out, 'frame', [AXIS + x, -0.2, z], head, detail === 0 ? 0.22 : 0.19, arch, sides);
      if (detail > 0) foot([AXIS + x, 0, z]);
    }
  }
}

function build(out, detail) {
  dome(out, detail);
  wallRun(out, stations(west, detail), detail);
  wallRun(out, stations(east, detail), detail);
  roofs(out, detail);
  porch(out, detail);
  if (detail > 0) openings(out, detail);
  gardenArch(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
