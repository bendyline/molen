import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import { glazedTowerSurfaces } from '../../../../../structure-catalog/mapped-glazed-tower-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

// The plan is written in the axes of the tower: u runs across it and v from the round front to the
// rear. The mapped outline gives the round front and the rear corners. The recess between the two
// parts, the storey height and the piers come from the construction photographs of 2007 and 2008
// (reference-rights/open-review.md).
const { axis, cross, grade: g, foundation, origin } = site;
const world = ([u, v]) => [u * axis[0] + v * cross[0], u * axis[1] + v * cross[1]];
const local = ([x, z]) => [x * axis[0] + z * axis[1], x * cross[0] + z * cross[1]];

const STOREY = 3.56;
const GROUND_TOP = 5.7;
const ROOF = GROUND_TOP + 72 * STOREY;
const CROWN = { set: 0.94, tip: 0.885, glassTop: 291.2, capTop: 294 };
const BANDS = [
  [112.3, 116.19],
  [224, 227.28],
];
const NECK = { half: 6, front: 11.55, rear: 21.5 };
const DRUM = { center: [0.05, -0.93], radius: 13.85 };
// Angles from the middle of the round front, in degrees, on both sides.
const DRUM_PIERS = [
  [36.6, 47.5],
  [70, 80],
  [100, 106],
];
// Distances from the front, on both long sides of the rear part.
const REAR_PIERS = [
  [21.5, 23],
  [25.9, 27.2],
  [31.8, 34.3],
  [39.2, 40.4],
  [43, 45.3],
  [50.3, 52.6],
];

const C = {
  glaze: [rgb('536b76'), rgb('627887'), rgb('5a7480')],
  pale: rgb('c5c8c0'),
  silver: rgb('c1c5bd'),
  wall: rgb('adad9d'),
  roof: rgb('909790'),
};

const drumPoint = (degrees, side, radius = DRUM.radius) => {
  const t = (degrees * Math.PI) / 180;
  return [
    DRUM.center[0] + side * radius * Math.sin(t),
    DRUM.center[1] - radius * Math.cos(t),
  ];
};
const degreesOf = ([u, v]) =>
  (Math.atan2(Math.abs(u - DRUM.center[0]), DRUM.center[1] - v) * 180) / Math.PI;

const mapped = site.outline.map(local);
const rearCorners = mapped.filter(([, v]) => v > 40).sort((a, b) => a[0] - b[0]);
const roundFront = mapped.filter(([, v]) => v < 40).sort((a, b) => a[0] - b[0]);
// The front points run from the left side over the tip to the right side.
const front = [
  ...roundFront.filter(([u]) => u < 0).sort((a, b) => degreesOf(b) - degreesOf(a)),
  ...roundFront.filter(([u]) => u >= 0).sort((a, b) => degreesOf(a) - degreesOf(b)),
];
const sideAt = (sideFront, corner, v) => [
  sideFront[0] + ((corner[0] - sideFront[0]) * (v - sideFront[1])) / (corner[1] - sideFront[1]),
  v,
];
const left = front[0];
const right = front.at(-1);
const backArc = [104, 116, 128, 141];
const drumRing = [
  ...backArc
    .filter((d) => d > degreesOf(left) + 4)
    .reverse()
    .map((d) => drumPoint(d, -1)),
  ...front,
  ...backArc.map((d) => drumPoint(d, 1)),
];
const rearLeft = sideAt(left, rearCorners[0], NECK.rear);
const rearRight = sideAt(right, rearCorners[1], NECK.rear);
const plan = [
  [-NECK.half, NECK.rear],
  [-NECK.half, NECK.front],
  ...drumRing,
  [NECK.half, NECK.front],
  [NECK.half, NECK.rear],
  rearRight,
  rearCorners[1],
  rearCorners[0],
  rearLeft,
];
const drum = [...drumRing, [5, 13.05], [0.05, 13.4], [-5, 13.05]];

const normalOf = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
};

/** A strip in front of a run of wall points; the ends and the free edges are closed. */
function strip(out, slot, points, y0, y1, depth, color, { closed = false, ends = !closed, caps = true } = {}) {
  const n = points.length;
  const segments = closed ? n : n - 1;
  const normals = Array.from({ length: segments }, (_, i) => normalOf(points[i], points[(i + 1) % n]));
  const outer = points.map((p, i) => {
    const before = normals[closed ? (i + segments - 1) % segments : Math.max(0, i - 1)];
    const after = normals[closed ? i : Math.min(segments - 1, i)];
    const s = depth / Math.max(0.45, 1 + before[0] * after[0] + before[1] * after[1]);
    return [p[0] + (before[0] + after[0]) * s, p[1] + (before[1] + after[1]) * s];
  });
  const at = (p, y) => {
    const [x, z] = world(p);
    return [x, g + y, z];
  };
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % n;
    const [a, b, A, B] = [points[i], points[j], outer[i], outer[j]];
    quad4(out, slot, at(B, y0), at(A, y0), at(A, y1), at(B, y1), color);
    if (!caps) continue;
    quad4(out, slot, at(B, y1), at(A, y1), at(a, y1), at(b, y1), color);
    quad4(out, slot, at(b, y0), at(a, y0), at(A, y0), at(B, y0), color);
  }
  if (!ends) return;
  const last = n - 1;
  quad4(out, slot, at(outer[0], y0), at(points[0], y0), at(points[0], y1), at(outer[0], y1), color);
  quad4(
    out,
    slot,
    at(points[last], y0),
    at(outer[last], y0),
    at(outer[last], y1),
    at(points[last], y1),
    color,
  );
}

/** The wall points of the round front between two angles; the left side counts negative. */
function drumRun(from, to) {
  const signed = drumRing.map((p) => degreesOf(p) * (p[0] < DRUM.center[0] ? -1 : 1));
  const cut = (d) => {
    const i = Math.max(
      1,
      signed.findIndex((s) => s >= d),
    );
    const [a, b] = [drumRing[i - 1], drumRing[i]];
    const t = (d - signed[i - 1]) / (signed[i] - signed[i - 1]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return [cut(from), ...drumRing.filter((_, i) => signed[i] > from + 0.6 && signed[i] < to - 0.6), cut(to)];
}

function piers() {
  const runs = [];
  for (const [from, to] of DRUM_PIERS) runs.push(drumRun(-to, -from), drumRun(from, to));
  const onRight = (v) => sideAt(right, rearCorners[1], v);
  const onLeft = (v) => sideAt(left, rearCorners[0], v);
  for (const [a, b] of REAR_PIERS.slice(1)) {
    runs.push([onRight(a), onRight(b)]);
    runs.push([onLeft(b), onLeft(a)]);
  }
  // The pier at each front corner of the rear part turns into the recess.
  runs.push([[11.9, NECK.rear], rearRight, onRight(23)]);
  runs.push([onLeft(23), rearLeft, [-11.9, NECK.rear]]);
  runs.push([
    [8.9, NECK.rear],
    [9.9, NECK.rear],
  ]);
  runs.push([
    [-9.9, NECK.rear],
    [-8.9, NECK.rear],
  ]);
  const depth = rearCorners[1][1];
  runs.push([onRight(55.3), rearCorners[1], [12.6, depth]]);
  runs.push([[-13.4, depth], rearCorners[0], onLeft(55.3)]);
  for (const u of [-4.9, 4.1])
    runs.push([
      [u + 0.8, depth],
      [u, depth],
    ]);
  return runs;
}

function glassRing(out, ring, y0, y1) {
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % n]].map(world);
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02) continue;
    const at = ([x, z], y) => [x, g + y, z];
    glassWall(
      out,
      'glass',
      [at(b, y0), at(a, y0), at(a, y1), at(b, y1)],
      2.31,
      STOREY,
      C.glaze[i % C.glaze.length],
    );
  }
}

function flatCap(out, ring, y) {
  const capped = out.addCap(
    'roof',
    'metric:uv',
    outwardRing(ring),
    [],
    () => g + y,
    [0, 1, 0],
    (p) => p,
    C.roof,
  );
  if (!capped) throw new Error('A roof outline could not be capped');
}

function crown(out, detail) {
  const about = (ring, s) =>
    ring.map(([u, v]) => [
      DRUM.center[0] + (u - DRUM.center[0]) * s,
      DRUM.center[1] + (v - DRUM.center[1]) * s,
    ]);
  const [low, high] = [about(drum, CROWN.set), about(drum, CROWN.tip)];
  const n = drum.length;
  const at = (p, y) => {
    const [x, z] = world(p);
    return [x, g + y, z];
  };
  const edge = (t) => low.map((p, i) => [p[0] + (high[i][0] - p[0]) * t, p[1] + (high[i][1] - p[1]) * t]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    glassWall(
      out,
      'glass',
      [at(low[j], ROOF), at(low[i], ROOF), at(high[i], CROWN.glassTop), at(high[j], CROWN.glassTop)],
      2.31,
      STOREY,
      C.glaze[i % C.glaze.length],
    );
  }
  if (detail >= 2) {
    const rows = Math.floor((CROWN.glassTop - ROOF) / STOREY);
    for (let k = 1; k <= rows; k += detail === 3 ? 1 : 2)
      strip(
        out,
        'trim',
        edge((k * STOREY) / (CROWN.glassTop - ROOF)),
        ROOF + k * STOREY - 0.12,
        ROOF + k * STOREY + 0.12,
        0.12,
        C.silver,
        { closed: true },
      );
  }
  const cap = about(drum, CROWN.tip + 0.012);
  extrude(out, 'trim', cap.map(world), g + CROWN.glassTop, g + CROWN.capTop, C.silver, {
    bottom: true,
    topSlot: 'roof',
    topColor: C.pale,
  });
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  const ring = plan.map(world);

  // The street storey: a low plinth, then shop glass between the piers.
  extrude(out, 'wall', ring, foundation, g + 0.6, C.wall, { top: false });
  glassRing(out, plan, 0.6, GROUND_TOP);
  glassRing(out, plan, GROUND_TOP, ROOF);
  flatCap(out, ring, ROOF);
  strip(out, 'trim', plan, GROUND_TOP - 0.5, GROUND_TOP + 0.5, 0.5, C.pale, { closed: true, caps: detail > 0 });
  for (const [y0, y1] of BANDS)
    strip(out, 'trim', plan, y0, y1, 0.36, C.silver, { closed: true, caps: detail > 0 });
  strip(out, 'trim', plan, ROOF - 1.4, ROOF, 0.36, C.silver, { closed: true });

  for (const run of piers())
    strip(out, 'wall', run, foundation - g, ROOF - 1, 0.28, C.pale, { caps: false });

  // The mapped outline fills the recess. A low link stands for that part.
  const link = (points) => {
    const wall = [points.at(-1), points[0]];
    flatCap(out, points.map(world), 4.9);
    const at = (p, y) => {
      const [x, z] = world(p);
      return [x, g + y, z];
    };
    quad4(
      out,
      'wall',
      at(wall[1], foundation - g),
      at(wall[0], foundation - g),
      at(wall[0], 4.9),
      at(wall[1], 4.9),
      C.wall,
    );
    if (detail === 0) return;
    const shop = (t) => wall[0].map((x, i) => x + (wall[1][i] - x) * t);
    for (let k = 0; k < 4; k++)
      strip(out, 'glass', [shop(0.06 + k * 0.23), shop(0.25 + k * 0.23)], 0.7, 3.9, 0.06, C.glaze[k % 3]);
  };
  const arc = (side) => drumRing.filter((p) => p[0] * side > 0 && degreesOf(p) > 95);
  link([rearRight, [NECK.half, NECK.rear], [NECK.half, NECK.front], ...arc(1).reverse(), right]);
  link([left, ...arc(-1).filter((p) => p !== left).reverse(), [-NECK.half, NECK.front], [-NECK.half, NECK.rear], rearLeft]);

  crown(out, detail);

  if (detail >= 2) {
    const step = detail === 3 ? 1 : 2;
    for (let k = 1; k < 72; k += step) {
      const y = GROUND_TOP + k * STOREY;
      if (BANDS.some(([y0, y1]) => y > y0 - 0.5 && y < y1 + 0.5)) continue;
      strip(out, 'trim', plan, y - 0.2, y + 0.2, 0.14, C.silver, { closed: true });
    }
    const mullion = drumRun(-1.1, 1.1);
    strip(out, 'trim', mullion, 0.6, ROOF - 1, 0.22, C.silver, { caps: false });
  }
  if (detail >= 1) {
    // Slabs stand out from the rear wall on every storey in the photograph of 25 January 2008.
    const depth = rearCorners[1][1];
    for (let k = 1; k < 72; k++) {
      const y = GROUND_TOP + k * STOREY;
      if (BANDS.some(([y0, y1]) => y > y0 - 0.5 && y < y1 + 0.5)) continue;
      for (const [u0, u1] of [
        [-12.9, -5.3],
        [5, 12.4],
      ])
        strip(
          out,
          'wall',
          [
            [u1, depth],
            [u0, depth],
          ],
          y - 0.22,
          y + 0.22,
          1.2,
          C.pale,
        );
    }
  }

  const mast = [
    [CROWN.capTop - 0.1, 0.92],
    [295.1, 0.85],
    [site.top - 3.4, 0.21],
    [site.top, 0.095],
  ];
  lathe(
    out,
    'trim',
    [origin[0], origin[1]],
    mast.map(([y, r]) => [g + y, r, r]),
    detail ? 12 : 6,
    C.pale,
  );
}

// Stainless steel drew the pale crossbands and the mast black; painted metal keeps their color.
export const surfaces = {
  ...glazedTowerSurfaces,
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.15 },
};
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
