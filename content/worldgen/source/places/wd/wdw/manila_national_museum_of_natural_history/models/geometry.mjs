/** Original medium-fi geometry for Antonio Toledo's museum building and its courtyard canopy. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import mapFrame from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Pale roof deck', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque museum glazing',
    roughness: 0.35,
  },
};
const stone = rgb('e4e3dd');
const white = rgb('edece4');
const plinth = rgb('b7b6aa');
const roof = rgb('dddcd3');
const annexRoof = rgb('9f8c74');
const paving = rgb('c1bcb3');
// Keep the thin stone surface above the viewer's 0.18 m landcover mesh.
const pavingLift = 0.24;
const shade = rgb('4f6268');
const glint = rgb('98aeb0');
const glass = [rgb('4e646d'), rgb('d0d5d0'), rgb('74878a'), rgb('bfc7c4')];

function face(out, slot, points, tint) {
  for (const [a, b, c] of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const triangle = [points[a], points[b], points[c]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

const { measuredOutline, courtyardOpening, core, frontApronStations } = mapFrame.geometry;
const [frontLeft, frontRight] = [measuredOutline[12], measuredOutline[9]];
const middleX = (frontLeft[0] + frontRight[0]) / 2;
const halfSpan = (frontRight[0] - frontLeft[0]) / 2;
const frontZ = (x) => 34.08 + 1.64 * Math.pow((x - middleX) / halfSpan, 2);
const shell = (div) => [
  ...Array.from({ length: div + 1 }, (_, k) => {
    const x = frontLeft[0] + ((frontRight[0] - frontLeft[0]) * k) / div;
    return [x, frontZ(x)];
  }),
  ...core,
];

function innerProfile([x, z]) {
  for (let i = 0; i < courtyardOpening.length; i++) {
    const [sx, sz] = courtyardOpening[i];
    const [ex, ez] = courtyardOpening[(i + 1) % courtyardOpening.length];
    const dx = ex - sx,
      dz = ez - sz;
    const determinant = x * dz - z * dx;
    if (Math.abs(determinant) < 0.0001) continue;
    const t = (sx * dz - sz * dx) / determinant;
    const u = (sx * z - sz * x) / determinant;
    if (t > 0 && u >= 0 && u <= 1) return [t * x, t * z];
  }
  throw new Error('Museum perimeter ray missed the courtyard opening');
}

function masonry(out, outside, inside, y0, y1, slot, tint) {
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    const point = ([x, z], y) => [x, y, z];
    const a = outside[i],
      b = outside[j],
      c = inside[j],
      d = inside[i];
    face(out, slot, [point(a, y0), point(b, y0), point(b, y1), point(a, y1)], tint);
    face(out, slot, [point(c, y0), point(d, y0), point(d, y1), point(c, y1)], tint);
    face(out, slot, [point(a, y1), point(b, y1), point(c, y1), point(d, y1)], tint);
  }
}

function opening(out, x, y, z, w, h, arched, detail) {
  if (!arched) {
    box(out, 'glass', [x - w / 2, y, z - 0.08], [x + w / 2, y + h, z + 0.14], shade);
  } else {
    const rise = w / 2;
    box(out, 'glass', [x - w / 2, y, z - 0.08], [x + w / 2, y + h - rise, z + 0.14], shade);
    const arc = detail === 3 ? 9 : 5;
    for (let i = 0; i < arc - 1; i++) {
      const a = (Math.PI * i) / (arc - 1),
        b = (Math.PI * (i + 1)) / (arc - 1);
      const cy = y + h - rise;
      const pts = [
        [x, cy, z + 0.14],
        [x + rise * Math.cos(a), cy + rise * Math.sin(a), z + 0.14],
        [x + rise * Math.cos(b), cy + rise * Math.sin(b), z + 0.14],
      ];
      out.addTriangle(
        'glass',
        'palette:#ffffff',
        pts,
        [0, 0, 1],
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        shade,
      );
    }
  }
  if (detail >= 2) {
    box(out, 'wall', [x - w / 2 - 0.17, y - 0.19, z], [x + w / 2 + 0.17, y, z + 0.25], white);
    beam(out, 'metal', [x, y, z + 0.17], [x, y + h * 0.93, z + 0.17], 0.083, 0.062, glint);
  }
}

function column(out, x, z, detail) {
  const sides = [6, 8, 10, 14][detail];
  const rings = (rows) => rows.map(([y, r]) => radialRing(y, r, r, sides, [x, z]));
  loft(
    out,
    'wall',
    rings([
      [4.4, 0.95],
      [5.15, 0.91],
      [5.25, 0.7],
      [17.9, 0.56],
      [18.22, 0.77],
      [18.57, 0.88],
    ]),
    white,
  );
  if (detail >= 2) {
    for (let i = 0; i < sides; i += 2) {
      const theta = (i * Math.PI * 2) / sides;
      const at = (y, r) => [x + r * Math.cos(theta), y, z + r * Math.sin(theta)];
      beam(out, 'wall', at(5.45, 0.68), at(17.76, 0.56), 0.071, 0.057, stone);
    }
  }
}

function canopy(out, detail) {
  const divisions = [8, 14, 24, 32][detail];
  const profile = [
    [24.06, 21.05],
    [25.04, 20.02],
    [26.22, 18.35],
    [27.38, 15.8],
    [28.33, 12.55],
    [29.02, 8.4],
    [29.4, 4.1],
  ];
  const levels = detail > 1 ? profile : profile.filter((_, i) => i % 2 === 0);
  // The photographed profile is scaled so its rim matches OSM building:part 795990980 (r 20.33 m).
  const scale = 20.33 / 21.05;
  const rim = levels.map(([y, r], i) =>
    radialRing(y, r * scale, r * scale, divisions, [0, 0], i % 2 ? Math.PI / divisions : 0),
  );
  const tri = (pts, color) =>
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      pts,
      normalFor(...pts),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  for (let j = 0; j < rim.length - 1; j++) {
    const a = rim[j],
      b = rim[j + 1];
    for (let k = 0; k < divisions; k++) {
      const next = (k + 1) % divisions;
      tri([a[k], a[next], b[k]], glass[(j % 2) * 2]);
      tri([b[k], a[next], b[next]], glass[(j % 2) * 2 + 1]);
      if (detail >= 2) {
        beam(out, 'metal', a[k], b[k], 0.17, 0.15, white);
        beam(out, 'metal', a[next], b[k], 0.17, 0.15, white);
      }
    }
  }
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    rim.at(-1),
    [0, 1, 0],
    ([x, , z]) => [x, z],
    glint,
  );
}

function roofedAnnex(out, outline, height, tint) {
  const ring = (y) => outline.map(([x, z]) => [x, y, z]);
  const points = ring(height);
  if (normalFor(points[0], points[1], points[2])[1] < 0) outline.reverse();
  loft(out, 'wall', [ring(-4.8), ring(height - 0.55)], plinth);
  loft(out, 'roof', [ring(height - 0.57), ring(height)], tint);
}

function frontApron(out) {
  const edge = ({ station, lateralEdges, modelHeight }) =>
    lateralEdges.map((x) => [x, modelHeight + pavingLift, station]);
  let [left, right] = edge(frontApronStations[0]);
  for (const row of frontApronStations.slice(1)) {
    const [nextLeft, nextRight] = edge(row);
    face(out, 'concrete', [left, nextLeft, nextRight, right], paving);
    left = nextLeft;
    right = nextRight;
  }
}

function guestEntrance(out, detail) {
  const outline = [16, 18, 20, 21].map((i) => measuredOutline[i]);
  const [, [ax, az], [bx, bz]] = outline;
  const length = Math.hypot(bx - ax, bz - az);
  const dx = (bx - ax) / length;
  const dz = (bz - az) / length;
  const [cx, cz] = [(ax + bx) / 2, (az + bz) / 2];
  const point = (u, y, offset = 0) => [
    cx + u * dx + offset * dz,
    y,
    cz + u * dz - offset * dx,
  ];
  const wallRing = (y) => outline.map(([x, z]) => [x, y, z]);
  const points = wallRing(19.32);
  if (normalFor(points[0], points[1], points[2])[1] < 0) outline.reverse();
  const pediment = [point(-5.17, 19.32, 0.36), point(0, 21.63, 0.36), point(5.17, 19.32, 0.36)];
  out.addTriangle(
    'wall', 'palette:#ffffff', pediment, normalFor(...pediment), [[0, 0], [0.5, 1], [1, 0]], stone,
  );
  if (detail === 0) {
    loft(out, 'wall', [wallRing(-4.8), wallRing(19.32)], stone);
    return;
  }
  loft(out, 'concrete', [wallRing(-4.8), wallRing(6.72)], plinth);
  loft(out, 'wall', [wallRing(6.72), wallRing(19.32)], stone);
  const panel = (u0, u1, y0, y1, offset) => {
    face(out, 'glass', [
      point(u0, y0, offset), point(u0, y1, offset), point(u1, y1, offset), point(u1, y0, offset),
    ], shade);
  };
  const arch = (halfWidth, bottom, spring, offset) => {
    panel(-halfWidth, halfWidth, bottom, spring, offset);
    const steps = detail >= 2 ? 9 : 5;
    const center = point(0, spring, offset);
    const edge = (j) => {
      const angle = (j * Math.PI) / steps;
      return point(halfWidth * Math.cos(angle), spring + halfWidth * Math.sin(angle), offset);
    };
    for (let i = 0; i < steps; i++) {
      const triangle = [center, edge(i + 1), edge(i)];
      out.addTriangle(
        'glass', 'palette:#ffffff', triangle, normalFor(...triangle), [[0, 0], [0, 1], [1, 0]], shade,
      );
    }
  };
  arch(1.7, 2.35, 4.5, 0.085);
  arch(1.5, 8.63, 12.1, 0.12);
  face(out, 'concrete', [
    point(-2.15, 2.58 + pavingLift, -0.28), point(2.15, 2.58 + pavingLift, -0.28),
    point(2.4, 2.51 + pavingLift, 3), point(-2.4, 2.51 + pavingLift, 3),
  ], paving);
  panel(-0.83, 0.83, 14.78, 16.84, 0.085);
  for (const u of [-3.9, -2.23, 2.23, 3.9]) {
    beam(out, 'wall', point(u, 7.28, 0.26), point(u, 17.82, 0.26), 0.58, 0.64, white);
    beam(out, 'wall', point(u, 17.71, 0.28), point(u, 18.15, 0.28), 0.78, 0.75, white);
  }
  const cornices = [
    [6.9, 0.4, 0.43], [7.42, 0.34, 0.56], [18.28, 0.48, 0.56], [19.18, 0.32, 0.68],
  ];
  for (const [y, thickness, depth] of cornices) {
    beam(out, 'wall', point(-5.17, y, depth), point(5.17, y, depth), thickness, 0.49, white);
  }
  for (const foot of [pediment[0], pediment[2]]) {
    beam(out, 'wall', foot, pediment[1], 0.32, 0.47, white);
  }
  if (detail >= 2) {
    for (const u of [-3.04, 3.04]) {
      panel(u - 0.24, u + 0.24, 8.75, 10.0, 0.11);
      panel(u - 0.24, u + 0.24, 12.7, 14.2, 0.11);
    }
  }
}

function rearAccess(out, detail) {
  guestEntrance(out, detail);
  if (detail > 0) {
    roofedAnnex(out, [2, 3, 4, 5].map((i) => measuredOutline[i]), 6.55, annexRoof);
  }
}

function buildMuseum(out, detail) {
  const div = [4, 10, 14, 20][detail];
  const outer = shell(div),
    inner = outer.map(innerProfile);
  const courtFloor = courtyardOpening.map(([x, z]) => [x, 0.18, z]).reverse();
  out.addConvexPolygon(
    'concrete',
    'palette:#ffffff',
    courtFloor,
    [0, 1, 0],
    ([x, , z]) => [x, z],
    white,
  );
  masonry(out, outer, inner, -5.05, 4.48, 'concrete', plinth);
  masonry(out, outer, inner, 4.47, 21.33, 'wall', stone);
  masonry(
    out,
    outer.map(([x, z]) => [x * 1.014, z * 1.021]),
    inner,
    18.4,
    19.35,
    'wall',
    white,
  );
  masonry(
    out,
    outer.map(([x, z]) => [x * 1.008, z * 1.012]),
    inner,
    21.15,
    21.56,
    'wall',
    white,
  );
  masonry(
    out,
    outer.map(([x, z]) => [x * 0.949, z * 0.949]),
    inner,
    21.55,
    23.94,
    'glass',
    shade,
  );
  masonry(
    out,
    outer.map(([x, z]) => [x * 0.956, z * 0.956]),
    inner,
    23.92,
    24.3,
    'roof',
    roof,
  );
  const steps = [3, 9, 18, 24][detail];
  for (let k = 0; k < steps; k++) {
    // The flight ends at the foot of OSM highway=steps way 1456119969 (z 49.2).
    const z = 49.2 - k * (13.4 / steps);
    const half = 15.15 - k * 0.042;
    box(
      out,
      'concrete',
      [-half, -5.05, 33.9],
      [half, (k + 1) * (4.44 / steps), z],
      k % 4 ? stone : white,
    );
  }
  for (const x of [-12.55, -7.53, -2.51, 2.51, 7.53, 12.55]) {
    column(out, x, frontZ(x) + 1.95, detail);
  }
  box(out, 'wall', [-15.75, 18.31, 33.65], [15.75, 19.48, 37.49], white);
  const bays = detail ? 7 : 5;
  for (let i = 0; i < bays; i++) {
    const x = ((2 * i) / (bays - 1) - 1) * 16.5;
    const z = frontZ(x) + 0.3;
    opening(out, x, 4.48, z, 3.6, 6.9, i % 2 === 0, detail);
    opening(out, x, 12.88, z, 3.21, 3.46, false, detail);
    if (detail) opening(out, x, 19.65, z, 1.26, 1.56, false, detail);
  }
  if (detail) {
    frontApron(out);
    for (const side of [-1, 1]) {
      const [frontX, frontZ] = side < 0 ? frontLeft : frontRight;
      const [rearX, rearZ] = side < 0 ? core[3] : core[0];
      const edge = (z) => frontX + ((rearX - frontX) * (z - frontZ)) / (rearZ - frontZ);
      const length = 7;
      for (let index = 0; index < length; index++) {
        const z = frontZ - 3.8 - (index * (frontZ - rearZ - 9.7)) / length;
        const x = edge(z);
        box(out, 'wall', [x - 0.51, 4.48, z - 0.67], [x + 0.51, 18.66, z + 0.67], white);
        const interval = detail === 3 ? 3 : 2;
        for (let tier = 0; tier < interval; tier++) {
          const y = 6.45 + tier * 4.26;
          const a = [edge(z + 2.05) + side * 0.13, y, z + 2.05];
          const b = [edge(z + 4.1) + side * 0.13, y, z + 4.1];
          const c = [b[0], y + 2.55, b[2]];
          const d = [a[0], y + 2.55, a[2]];
          face(out, 'glass', side < 0 ? [a, b, c, d] : [d, c, b, a], shade);
        }
      }
    }
    const [left, right] = [core[1], core[0]];
    const normal = [right[1] - left[1], left[0] - right[0]];
    const magnitude = Math.hypot(...normal);
    const point = (t, y, offset) => [
      left[0] + (right[0] - left[0]) * t + (normal[0] / magnitude) * offset,
      y,
      left[1] + (right[1] - left[1]) * t + (normal[1] / magnitude) * offset,
    ];
    for (let i = 0; i < 9; i++) {
      const center = (i + 0.6) / 9.8;
      const [x, , z] = point(center, 0, 0.24);
      box(out, 'wall', [x - 0.4, 4.48, z - 0.41], [x + 0.4, 18.3, z + 0.41], white);
      for (const y of [6.1, 10.35, 14.6]) {
        const facePoints = [
          point(center - 0.022, y, 0.13),
          point(center + 0.014, y, 0.13),
          point(center + 0.014, y + 2.55, 0.13),
          point(center - 0.022, y + 2.55, 0.13),
        ];
        face(out, 'glass', facePoints.reverse(), shade);
      }
    }
  }
  rearAccess(out, detail);
  canopy(out, detail);
}

export const buildSkyline = (out) => buildMuseum(out, 0);
export const buildDistrict = (out) => buildMuseum(out, 1);
export const buildStreet = (out) => buildMuseum(out, 2);
export const buildCloseup = (out) => buildMuseum(out, 3);
