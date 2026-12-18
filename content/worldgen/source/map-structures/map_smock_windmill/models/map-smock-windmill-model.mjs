/** Detailed reusable class assets. These are not replicas of named landmarks. */

import {
  beam,
  loft,
  normalFor,
  radialRing,
  sphere,
  torus,
} from '../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  colors,
  profile,
  quad,
  tube,
} from '../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { buildMillingDrivetrain } from './map-smock-windmill-drivetrain.mjs';
import { buildInteriorWalls, buildMillingFloors } from './map-smock-windmill-interior.mjs';

const wood = [0.26, 0.19, 0.115],
  paleWood = [0.69, 0.6, 0.42],
  painted = [0.8, 0.81, 0.73];
const roof = [0.2, 0.24, 0.22],
  brick = [0.47, 0.24, 0.16];
const rotateY = (p, a) => [
  p[0] * Math.cos(a) + p[2] * Math.sin(a),
  p[1],
  -p[0] * Math.sin(a) + p[2] * Math.cos(a),
];
const smockShaftTilt = (10 * Math.PI) / 180;
const galleryDoorAngle = (3 * Math.PI) / 4;
const smockRotorPoint = ([x, y, z]) => [
  x,
  19.2 + y * Math.cos(smockShaftTilt) + z * Math.sin(smockShaftTilt),
  4.6 - y * Math.sin(smockShaftTilt) + z * Math.cos(smockShaftTilt),
];
const smockSailPoint = (angle, u, r, z) =>
  smockRotorPoint([
    u * Math.cos(angle) + r * Math.sin(angle),
    -u * Math.sin(angle) + r * Math.cos(angle),
    z,
  ]);

function hollowCap(out, layers, sides) {
  const outer = layers.map(([y, rx, rz]) => radialRing(y, rx, rz, sides));
  const inner = layers.map(([y, rx, rz], index) =>
    radialRing(
      y - (index === 0 ? 0 : 0.08),
      Math.max(0.03, rx - 0.12),
      Math.max(0.03, rz - 0.12),
      sides,
    ),
  );
  loft(out, 'roof', outer, roof, { cap: false });
  loft(
    out,
    'timber',
    inner.map((ring) => [...ring].reverse()),
    [0.33, 0.27, 0.21],
    { cap: false },
  );
  for (const [index, inside] of [inner[0], inner.at(-1)].entries()) {
    const outside = index === 0 ? outer[0] : outer.at(-1);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const rim =
        index === 0
          ? [outside[j], outside[i], inside[i], inside[j]]
          : [outside[i], outside[j], inside[j], inside[i]];
      quad(out, 'roof', rim, normalFor(rim[0], rim[1], rim[2]), roof);
    }
  }
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    outer.at(-1),
    [0, 1, 0],
    ([x, , z]) => [x, z],
    roof,
  );
}

const galleryFlights = [
  [-1.9, -0.72, 0.05, 3.06, 7.42, 11.29, galleryDoorAngle],
  [-0.56, 0.62, 3.06, 6.07, 11.29, 7.64, galleryDoorAngle],
];
export const galleryRamps = galleryFlights.map(([left, right, ...rise]) => [
  left + 0.03,
  right - 0.03,
  ...rise,
]);

function buildGalleryStairs(out, treads) {
  const point = (x, y, z) => rotateY([x, y, z], galleryDoorAngle);
  const plank = (left, right, bottom, top, inner, outer, target) => {
    const ring = (y) => [
      point(left, y, inner),
      point(left, y, outer),
      point(right, y, outer),
      point(right, y, inner),
    ];
    loft(target, 'timber', [ring(bottom), ring(top)], wood);
  };
  plank(-2.04, 0.76, 2.91, 3.06, 11.28, 12.28, out);
  plank(-2.02, -0.65, 0, 0.05, 6.7, 7.43, out);
  plank(-0.59, 0.65, 5.99, 6.073, 7.07, 7.65, out);
  for (const [left, right, y0, y1, z0, z1] of galleryFlights) {
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const a = z0 + ((z1 - z0) * i) / steps;
      const b = z0 + ((z1 - z0) * (i + 1)) / steps;
      const rise = y0 + ((y1 - y0) * (i + 1)) / steps;
      plank(left, right, rise - 0.1, rise, Math.min(a, b), Math.max(a, b), treads);
    }
    for (const x of [left, right]) {
      beam(
        treads,
        'timber',
        point(x, Math.max(0.12, y0), z0),
        point(x, y1 - 0.12, z1),
        0.14,
        0.2,
        wood,
      );
      beam(out, 'timber', point(x, y0 + 0.97, z0), point(x, y1 + 0.97, z1), 0.08, 0.12, painted);
      for (const fraction of [0.05, 0.33, 0.66, 0.95]) {
        const angle = z0 + (z1 - z0) * fraction;
        const rise = y0 + (y1 - y0) * fraction;
        beam(
          out,
          'timber',
          point(x, rise, angle),
          point(x, rise + 0.97, angle),
          0.078,
          0.08,
          painted,
        );
      }
    }
  }
  for (const x of [-1.93, 0.67]) {
    for (const z of [11.39, 12.19]) {
      beam(out, 'timber', point(x, 0, z), point(x, 3.06, z), 0.16, 0.17, wood);
      beam(out, 'timber', point(x, 3.06, z), point(x, 4.05, z), 0.09, 0.09, painted);
    }
    beam(out, 'timber', point(x, 4.05, 11.39), point(x, 4.05, 12.19), 0.09, 0.1, painted);
  }
  beam(out, 'timber', point(-1.93, 4.05, 12.19), point(0.67, 4.05, 12.19), 0.09, 0.1, painted);
}

function doorOpening(out, angle, radius, floor, width, height) {
  const corners = (x, y) => rotateY([x, floor + y, radius(floor + y) + 0.075], angle);
  for (const x of [-width / 2, width / 2]) {
    beam(out, 'timber', corners(x, 0), corners(x, height), 0.115, 0.13, painted);
  }
  beam(out, 'timber', corners(-width / 2, height), corners(width / 2, height), 0.14, 0.13, painted);
  const hingeAngle = angle - 1.45;
  const hinge = corners(-width / 2 + 0.05, 0);
  const doorPoint = (x, y, depth) => rotateY([x, y, depth], hingeAngle).map((p, i) => p + hinge[i]);
  const span = width - 0.15;
  for (let panel = 0; panel < 7; panel++) {
    const left = (panel * span) / 7;
    const right = ((panel + 0.98) * span) / 7;
    const plank = (y) => [
      doorPoint(left, y, -0.034),
      doorPoint(left, y, 0.034),
      doorPoint(right, y, 0.034),
      doorPoint(right, y, -0.034),
    ];
    loft(out, 'timber', [plank(0.07), plank(height - 0.14)], panel % 2 === 0 ? wood : paleWood);
  }
  for (const y of [0.36, height - 0.46])
    beam(
      out,
      'trim',
      doorPoint(0.01, y, 0.05),
      doorPoint(span - 0.05, y, 0.05),
      0.065,
      0.045,
      colors.steel,
    );
}

function facadePanel(out, angle, lowerRadius, upperRadius, y, width, height, slot, color) {
  const points = [
    [-width / 2, y, lowerRadius],
    [width / 2, y, lowerRadius],
    [width / 2, y + height, upperRadius],
    [-width / 2, y + height, upperRadius],
  ].map((p) => rotateY(p, angle));
  quad(out, slot, points, [Math.sin(angle), 0, Math.cos(angle)], color);
}

export function buildSmockWindmill(out, parts, detailed) {
  const body = out;
  const sides = 8,
    offset = Math.PI / 8;
  loft(
    out,
    'foundation',
    [
      radialRing(0, 5.1, 5.1, sides, [0, 0], offset),
      radialRing(0.32, 5.1, 5.1, sides, [0, 0], offset),
    ],
    colors.stone,
  );
  const bodyRadius = (y) => 4.8 - (y - 6) * (1.6 / 13);
  const wallRadius = (y) => (y < 6 ? 4.85 : bodyRadius(y)) * Math.cos(offset);
  buildInteriorWalls(body);
  buildMillingFloors(body, parts.steps, detailed);
  // Real weatherboard laps follow the shared surface's 200 mm exposure. Brick courses
  // use the library's metric pattern rather than a conflicting coarse geometry grid.
  for (let face = 0; face < sides; face++) {
    const angle = (face * Math.PI) / 4;
    for (let row = 0; detailed && row < 65; row++) {
      const y = 6 + row * 0.2,
        r0 = bodyRadius(y),
        r1 = bodyRadius(y + 0.195);
      const width0 = r0 * 2 * Math.sin(Math.PI / 8),
        width1 = r1 * 2 * Math.sin(Math.PI / 8);
      const z0 = r0 * Math.cos(Math.PI / 8) + 0.037,
        z1 = r1 * Math.cos(Math.PI / 8) + 0.008;
      const color = row % 5 === 0 ? [0.225, 0.263, 0.238] : roof;
      const exitGap = face === 3 && y < 8.12 && y + 0.195 > 6.07;
      const spans = exitGap
        ? [
            [-Infinity, -0.59],
            [0.59, Infinity],
          ]
        : [[-Infinity, Infinity]];
      const clamp = (value, width) => Math.max(-width / 2, Math.min(width / 2, value));
      for (const [left, right] of spans) {
        const p = [
          [clamp(left, width0), y, z0],
          [clamp(right, width0), y, z0],
          [clamp(right, width1), y + 0.195, z1],
          [clamp(left, width1), y + 0.195, z1],
        ].map((point) => rotateY(point, angle));
        quad(out, 'smock', p, [Math.sin(angle), 0.04, Math.cos(angle)], color);
      }
    }
    // A framed window on alternating elevations, with sill, glazing and mullions.
    if (face % 2 === 0)
      for (const y of [face === 0 ? 3.5 : 2.1, 8.7, 13.6]) {
        const frameRadius = (height) => wallRadius(height) + 0.055;
        facadePanel(
          out,
          angle,
          frameRadius(y),
          frameRadius(y + 1.4),
          y,
          1.1,
          1.4,
          'timber',
          painted,
        );
        facadePanel(
          out,
          angle,
          frameRadius(y + 0.09) + 0.02,
          frameRadius(y + 1.28) + 0.02,
          y + 0.09,
          0.92,
          1.19,
          'window',
          colors.glass,
        );
        for (const dx of [-0.51, 0, 0.51])
          beam(
            out,
            'timber',
            rotateY([dx, y, frameRadius(y) + 0.04], angle),
            rotateY([dx, y + 1.4, frameRadius(y + 1.4) + 0.04], angle),
            0.065,
            0.07,
            painted,
          );
        beam(
          out,
          'timber',
          rotateY([-0.55, y + 0.67, frameRadius(y + 0.67) + 0.04], angle),
          rotateY([0.55, y + 0.67, frameRadius(y + 0.67) + 0.04], angle),
          0.065,
          0.07,
          painted,
        );
        beam(
          out,
          'timber',
          rotateY([-0.68, y - 0.04, frameRadius(y - 0.04) + 0.1], angle),
          rotateY([0.68, y - 0.04, frameRadius(y - 0.04) + 0.1], angle),
          0.13,
          0.24,
          painted,
        );
      }
  }
  // Wagon/person entrance has an actual inset dark surface with plank door and frame.
  doorOpening(out, 0, () => wallRadius(0.32), 0.32, 1.8, 2.6);
  // Gallery: radially laid planks, deep cross beams, posts and diagonal braces.
  for (let face = 0; face < 8; face++) {
    const a = (face * Math.PI) / 4;
    const planks = detailed ? 13 : 2;
    for (let k = 0; k < planks; k++) {
      const t0 = a + ((k / planks - 0.5) * Math.PI) / 4,
        t1 = a + (((k + (detailed ? 0.94 : 1)) / planks - 0.5) * Math.PI) / 4;
      const p = (r, t, y) => [Math.sin(t) * r, y, Math.cos(t) * r];
      loft(
        out,
        'timber',
        [
          [p(4.42, t0, 5.93), p(7.4, t0, 5.93), p(7.4, t1, 5.93), p(4.42, t1, 5.93)],
          [p(4.42, t0, 6.07), p(7.4, t0, 6.07), p(7.4, t1, 6.07), p(4.42, t1, 6.07)],
        ],
        k % 3 === 0 ? [0.47, 0.39, 0.28] : [0.43, 0.35, 0.24],
      );
    }
    const edge = rotateY([1.23, 5.8, 7.19], a),
      wall = rotateY([1.23, 2.5, 4.43], a);
    beam(out, 'timber', wall, edge, 0.22, 0.28, wood);
    beam(out, 'timber', rotateY([1.23, 5.78, 4.43], a), edge, 0.25, 0.32, wood);
  }
  const stairOpening = [galleryDoorAngle - 0.105, galleryDoorAngle + 0.105];
  const posts = Array.from({ length: 40 }, (_, index) => (index * Math.PI) / 20).filter(
    (angle) => angle < stairOpening[0] || angle > stairOpening[1],
  );
  posts.push(...stairOpening);
  posts.sort((a, b) => a - b);
  const railPoint = (angle, y) => [Math.sin(angle) * 7.25, y, Math.cos(angle) * 7.25];
  for (const [index, angle] of posts.entries()) {
    beam(out, 'timber', railPoint(angle, 6.05), railPoint(angle, 7.16), 0.09, 0.09, painted);
    const next = posts[(index + 1) % posts.length];
    if (angle === stairOpening[0]) continue;
    for (const y of [6.55, 7.16]) {
      beam(out, 'timber', railPoint(angle, y), railPoint(next, y), 0.1, 0.12, painted);
    }
  }
  // A door and short sill connect the gallery to the stair side.
  const galleryFloor = 6.07;
  doorOpening(out, galleryDoorAngle, wallRadius, galleryFloor, 1.18, 2.05);
  beam(
    out,
    'timber',
    rotateY([-0.59, galleryFloor, 4.49], galleryDoorAngle),
    rotateY([0.59, galleryFloor, 4.49], galleryDoorAngle),
    0.24,
    0.13,
    wood,
  );
  // Rotatable ogee cap and visible curb ring. Rings follow a designed ogee profile.
  torus(out, 'trim', [0, 19.1, 0], 3.13, 0.13, colors.steel, 64, 8);
  const cap = parts.cap;
  out = cap;
  const capLayers = [
    [19.08, 3.5, 3.5],
    [19.7, 3.65, 3.6, 'roof', roof],
    [20.6, 3.25, 3.35, 'roof', roof],
    [21.5, 2.4, 2.8, 'roof', roof],
    [22.3, 1.1, 1.65, 'roof', roof],
    [22.65, 0.08, 0.15, 'roof', roof],
  ];
  hollowCap(out, capLayers, detailed ? 48 : 32);
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    beam(
      out,
      'timber',
      [Math.cos(a) * 3.6, 19.7, Math.sin(a) * 3.55],
      [Math.cos(a) * 2.37, 21.5, Math.sin(a) * 2.77],
      0.045,
      0.06,
      [0.3, 0.33, 0.3],
    );
  }
  // Four lattice-and-cloth common sails on a windshaft tilted slightly above horizontal.
  const windshaft = parts.windshaft;
  out = windshaft;
  tube(
    out,
    'trim',
    smockRotorPoint([0, 0, -7.1]),
    smockRotorPoint([0, 0, 0.7]),
    0.23,
    colors.steel,
    24,
  );
  sphere(out, 'trim', smockRotorPoint([0, 0, 0.3]), [0.56, 0.56, 0.45], colors.dark, 24, 12);
  for (let blade = 0; blade < 4; blade++) {
    const a = (blade * Math.PI) / 2;
    const sail = (u, r, z) => smockSailPoint(a, u, r, z);
    beam(out, 'timber', sail(0, 0.25, 0), sail(0, 11.5, 0), 0.18, 0.22, painted);
    for (const u of [-0.25, 1.1, 1.8])
      beam(out, 'timber', sail(u, 2.0, 0.03), sail(u, 11.45, 0.03), 0.08, 0.075, painted);
    for (let r = 2; r <= 11.4; r += detailed ? 0.39 : 0.79)
      beam(out, 'timber', sail(-0.38, r, 0.04), sail(1.86, r, 0.04), 0.06, 0.07, painted);
    // A continuous cloth strip stays on the same side of each sail frame.
    const cloth = (depth) => [
      sail(0.1, 3.2, 0.12 + depth),
      sail(1.08, 3.2, 0.1 + depth),
      sail(1.08, 10.925, 0.1 + depth),
      sail(0.1, 10.925, 0.12 + depth),
    ];
    loft(out, 'canvas', [cloth(0), cloth(0.018)], [0.88, 0.85, 0.73]);
  }
  // Manual winding tailpole and bracing to the rear of the gallery, rather than an arbitrary extra rotor.
  out = cap;
  beam(out, 'timber', [0, 20.4, -3], [0, 6.55, -8.9], 0.22, 0.28, wood);
  for (const x of [-2.5, 2.5])
    beam(out, 'timber', [x, 19.6, -1.9], [0, 9.4, -7.5], 0.16, 0.18, wood);
  out = body;
  for (const x of [-0.75, 0.75])
    beam(out, 'timber', [x, 6.15, -7.1], [x, 7.15, -7.1], 0.12, 0.12, painted);
  tube(out, 'trim', [-0.85, 6.9, -7.1], [0.85, 6.9, -7.1], 0.12, colors.steel, 12);
  // Exposed access stair on one side of the gallery.
  buildGalleryStairs(out, parts.steps);
  buildMillingDrivetrain(parts, detailed);
}

/** Preserve the octagon, gallery, winding tail, and four pale sail outlines at long range. */
export function buildSmockSkyline(out, parts, detailed) {
  const body = out;
  const ring = (y, radius) => radialRing(y, radius, radius, 8, [0, 0], Math.PI / 8);
  loft(out, 'foundation', [ring(0, 5.1), ring(0.32, 5.1)], colors.stone);
  loft(out, 'brick', [ring(0.32, 4.85), ring(6, 4.85)], brick);
  loft(out, 'smock', [ring(6, 4.8), ring(19, 3.2)], roof);
  const galleryPoint = (angle, radius, y) => [
    Math.sin(angle) * radius,
    y,
    Math.cos(angle) * radius,
  ];
  for (let index = 0; index < 8; index++) {
    const a = (index * Math.PI) / 4,
      b = a + Math.PI / 4;
    const deck = (y) => [
      galleryPoint(a, 4.35, y),
      galleryPoint(a, 7.4, y),
      galleryPoint(b, 7.4, y),
      galleryPoint(b, 4.35, y),
    ];
    loft(out, 'timber', [deck(5.88), deck(6.07)], wood);
    beam(
      out,
      'timber',
      galleryPoint(a, 7.25, 7.12),
      galleryPoint(b, 7.25, 7.12),
      0.12,
      0.12,
      painted,
    );
    if (detailed || index % 2 === 0) {
      beam(
        out,
        'timber',
        galleryPoint(a, 7.25, 6.07),
        galleryPoint(a, 7.25, 7.12),
        0.1,
        0.1,
        painted,
      );
      beam(out, 'timber', galleryPoint(a, 4.45, 2.5), galleryPoint(a, 7.3, 5.9), 0.22, 0.28, wood);
    }
  }
  if (detailed) {
    for (let face = 0; face < 8; face += 2) {
      const angle = (face * Math.PI) / 4;
      for (const y of [face === 0 ? 3.5 : 2.1, 8.7, 13.6]) {
        const radius = (height) =>
          (height < 6 ? 4.85 : 4.8 - ((height - 6) * 1.6) / 13) * Math.cos(Math.PI / 8);
        facadePanel(
          out,
          angle,
          radius(y) + 0.03,
          radius(y + 1.4) + 0.03,
          y,
          1.16,
          1.43,
          'timber',
          painted,
        );
        facadePanel(
          out,
          angle,
          radius(y + 0.11) + 0.045,
          radius(y + 1.29) + 0.045,
          y + 0.11,
          0.92,
          1.18,
          'window',
          colors.glass,
        );
      }
    }
    facadePanel(out, 0, 4.52, 4.52, 0.32, 1.8, 2.6, 'timber', paleWood);
  }
  const cap = parts.cap;
  out = cap;
  profile(
    out,
    [
      [19.08, 3.5, 3.5],
      [19.7, 3.65, 3.6, 'roof', roof],
      [20.65, 3.25, 3.35, 'roof', roof],
      [21.55, 2.4, 2.8, 'roof', roof],
      [22.65, 0.08, 0.15, 'roof', roof],
    ],
    detailed ? 24 : 12,
  );
  out = parts.windshaft;
  tube(
    out,
    'trim',
    smockRotorPoint([0, 0, -4.8]),
    smockRotorPoint([0, 0, 0.7]),
    0.36,
    colors.steel,
    8,
  );
  for (let blade = 0; blade < 4; blade++) {
    const angle = (blade * Math.PI) / 2;
    const sail = (u, r, z = 0) => smockSailPoint(angle, u, r, z);
    beam(out, 'timber', sail(0, 0.25), sail(0, 11.5), 0.19, 0.22, painted);
    for (const u of [-0.25, 1.8]) {
      beam(out, 'timber', sail(u, 2), sail(u, 11.45), 0.085, 0.085, painted);
    }
    const ribs = detailed
      ? [2, 2.94, 3.88, 4.82, 5.76, 6.7, 7.64, 8.58, 9.52, 10.46, 11.4]
      : [2, 4.35, 6.7, 9.05, 11.4];
    for (const r of ribs) {
      beam(out, 'timber', sail(-0.38, r), sail(1.86, r), 0.07, 0.075, painted);
    }
    const cloth = (offset) => [
      sail(0.1, 3.2, 0.13 + offset),
      sail(1.08, 3.2, 0.11 + offset),
      sail(1.08, 10.925, 0.11 + offset),
      sail(0.1, 10.925, 0.13 + offset),
    ];
    loft(out, 'canvas', [cloth(0), cloth(0.018)], [0.88, 0.85, 0.73]);
  }
  beam(cap, 'timber', [0, 20.4, -3], [0, 6.55, -8.9], 0.22, 0.28, wood);
  for (const [left, right, y0, y1, z0, z1] of galleryFlights) {
    const x = (left + right) / 2;
    beam(
      body,
      'timber',
      rotateY([x, y0 + 0.07, z0], galleryDoorAngle),
      rotateY([x, y1 - 0.09, z1], galleryDoorAngle),
      right - left,
      0.18,
      wood,
    );
  }
  beam(
    body,
    'timber',
    rotateY([-1.94, 2.98, 11.76], galleryDoorAngle),
    rotateY([0.7, 2.98, 11.76], galleryDoorAngle),
    1.0,
    0.18,
    wood,
  );
}
