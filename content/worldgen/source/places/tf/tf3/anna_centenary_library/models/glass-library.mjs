import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  frame: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93, metallic: 0 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.14 },
};

const color = {
  frame: rgb('d1cdc1'),
  column: rgb('c4bfb1'),
  spandrel: rgb('ddd9ce'),
  wall: rgb('c7c5b9'),
  roof: rgb('c7c5b7'),
  floor: rgb('a59f93'),
  tread: rgb('b7b1a6'),
  shadow: rgb('7b776e'),
  glass: rgb('456373'),
  glassDeep: rgb('304e5e'),
  glassSoft: rgb('577784'),
  glassLight: rgb('628791'),
  metal: rgb('71848b'),
  reed: rgb('9d9786'),
  greenRoof: rgb('7e8b59'),
};

const plan = { left: -34.8, right: 34.3, rear: -39.4, front: 29.8 };
const y = {
  vestibule: 0.7,
  podium: 7.95,
  upperBase: 9.3,
  upperGlass: 35.2,
  lattice: 37.1,
  crown: 38.25,
};

function face(out, surface, points, tint) {
  out.addQuad(
    surface,
    'palette:#ffffff',
    points,
    normalFor(...points),
    points.map(([x, y, z]) => [x + z, y]),
    tint,
  );
}
function along(a, b, t) {
  return a + (b - a) * t;
}
function alongPlan(a, b, t) {
  return [along(a[0], b[0], t), along(a[1], b[1], t)];
}
function at([x, z], height) {
  return [x, height, z];
}
function strip(out, surface, a, b, bottom, top, tint) {
  face(out, surface, [at(a, bottom), at(b, bottom), at(b, top), at(a, top)], tint);
}
function bar(out, surface, a, b, base, height, depth, tint) {
  beam(out, surface, at(a, base + height / 2), at(b, base + height / 2), depth, height, tint);
}
function screens(out, a, b, base, top, bayCount, levels, detail, palette = color.glass) {
  strip(out, 'glass', a, b, base, top, palette);
  if (!detail) return;
  const mullions = detail === 2 ? bayCount : Math.ceil(bayCount / 3);
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const span = Math.hypot(dx, dz);
  const offset = (p) => [p[0] - (0.07 * dz) / span, p[1] + (0.07 * dx) / span];
  for (let i = 0; i < mullions; i++) {
    const u = i / mullions,
      v = (i + 1) / mullions;
    if (detail === 2 && (i % 4 === 1 || i % 9 === 4)) {
      const from = offset(alongPlan(a, b, u + 0.01)),
        to = offset(alongPlan(a, b, v - 0.01));
      strip(
        out,
        'glass',
        from,
        to,
        base + 0.12,
        top - 0.12,
        i % 4 === 1 ? color.glassSoft : color.glassDeep,
      );
    }
    const p = offset(alongPlan(a, b, u));
    beam(out, 'trim', at(p, base + 0.07), at(p, top - 0.07), 0.09, 0.085, color.metal);
  }
  for (let l = 1; l < levels; l++) {
    const h = along(base, top, l / levels);
    bar(out, 'trim', offset(a), offset(b), h, 0.1, 0.085, color.metal);
  }
}
function porch(out, detail) {
  B(out, 'floor', -0.3, -0.36, -4.8, 69.2, 0.36, 69.7, color.floor);
  B(out, 'wall', -18.2, 0.02, -7.85, 32.6, 8.13, 60.4, color.wall);
  B(out, 'wall', 15.5, 0.05, -12.5, 36.65, 8.1, 47.35, color.wall);
  screens(out, [-33.94, 22.47], [-2.88, 22.47], 0.35, 7.83, 14, 2, detail, color.glassDeep);
  screens(out, [-1.55, 11.18], [31.75, 11.18], 0.7, 7.9, 15, 2, detail, color.glassDeep);
  screens(out, [34.12, 10.9], [34.12, -34.95], 0.65, 7.82, 18, 2, detail, color.glassDeep);
  screens(out, [-34.7, -34.75], [-34.7, 21.5], 1.05, 7.52, 20, 2, detail, color.glassDeep);
  B(out, 'frame', -0.2, y.podium, 7.68, 69.4, 1.35, 43.8, color.frame);
  B(out, 'frame', -0.2, y.podium, -25.95, 69.4, 1.35, 23.5, color.frame);
  B(out, 'frame', 16.5, y.podium, 30.25, 34.99, 1.35, 3.55, color.frame);
  B(out, 'floor', 15.4, -0.03, 19.3, 36.35, 0.73, 17.25, color.tread);
  for (const [x, z, w, d] of [
    [-3.76, 27.8, 2.25, 2.2],
    [10.55, 26.8, 1.58, 1.7],
    [23.6, 27.0, 1.5, 1.65],
    [32.37, 27.32, 3.55, 3.2],
  ]) {
    B(out, 'frame', x, 0.55, z, w, 7.63, d, color.column);
  }
  B(out, 'frame', -26.25, 0.1, 22.55, 1.18, 7.85, 1.35, color.frame);
  B(out, 'frame', -11.8, 0.1, 22.55, 1.18, 7.85, 1.34, color.frame);
  if (detail) {
    for (const x of [4.7, 9.25, 13.8, 18.35, 22.9, 27.45]) {
      B(out, 'trim', x, 0.71, 11.35, 0.11, 2.95, 0.13, color.metal);
    }
    B(out, 'trim', 16.08, 3.62, 11.35, 23.08, 0.135, 0.115, color.metal);
    for (const x of [2.5, 8.5, 15, 21, 27.5]) {
      B(out, 'frame', x, 7.6, 20.5, 0.23, 0.35, 19.7, color.column);
    }
    for (const z of [14.5, 19, 24, 28]) {
      B(out, 'frame', 15.5, 7.6, z, 33.4, 0.35, 0.23, color.column);
    }
  }
  const tiers = detail ? 4 : 2,
    stepRun = 2.56 / tiers;
  for (let i = 0; i < tiers; i++)
    B(
      out,
      'floor',
      13.75,
      -0.02,
      28.02 + (i + 0.5) * stepRun,
      26.5,
      0.72 * (1 - i / tiers),
      stepRun + 0.018,
      color.tread,
    );
  face(
    out,
    'floor',
    [
      [28.0, 0, 39.38],
      [32.73, 0, 39.38],
      [32.73, 0.7, 27.88],
      [28.0, 0.7, 27.88],
    ],
    color.tread,
  );
  face(
    out,
    'floor',
    [
      [28.0, 0, 39.38],
      [28.0, 0, 27.88],
      [28.0, 0.7, 27.88],
      [28.0, 0.03, 39.38],
    ],
    color.shadow,
  );
  face(
    out,
    'floor',
    [
      [32.73, 0, 27.88],
      [32.73, 0, 39.38],
      [32.73, 0.03, 39.38],
      [32.73, 0.7, 27.88],
    ],
    color.shadow,
  );
  if (detail) {
    for (const side of [28.12, 32.59]) {
      beam(out, 'trim', [side, 1.62, 27.88], [side, 0.92, 39.38], 0.08, 0.1, color.metal);
      for (const atZ of [28.1, 31.7, 35.4, 39.1]) {
        const footing = (0.7 * (39.38 - atZ)) / 11.5;
        B(out, 'trim', side, footing, atZ, 0.085, 0.92, 0.085, color.metal);
      }
    }
  }
}

function readingWings(out, detail) {
  B(out, 'wall', -17.25, y.upperBase, -0.6, 26.8, 25.77, 55.9, color.wall);
  B(out, 'wall', 0.5, y.upperBase, -25.8, 62.8, 25.77, 25.8, color.wall);
  B(out, 'wall', -32.35, y.upperBase, 9.32, 3.16, 25.77, 36.14, color.wall);
  B(out, 'roof', -17.67, 35.07, -0.8, 32.38, 1.13, 58.55, color.roof);
  B(out, 'roof', -0.5, 35.07, -25.7, 68.4, 1.13, 26.6, color.roof);
  screens(out, [-32.8, 28.01], [-5.3, 28.01], 9.4, 35.13, 14, 6, detail, color.glassDeep);
  screens(out, [32.15, -8.75], [32.15, -36.75], 9.34, 35.17, 14, 6, detail, color.glassDeep);
  screens(out, [31.65, -39.54], [-16.22, -39.54], 9.35, 35.09, 17, 6, detail);
  for (const [a, b] of [
    [
      [-29.8, 28.38],
      [-12.1, 28.38],
    ],
    [
      [32.55, -16.4],
      [32.55, -32.2],
    ],
    [
      [26.4, -39.88],
      [-11.7, -39.88],
    ],
  ]) {
    for (const level of detail ? [12.0, 16.3, 20.5, 24.8, 29.1, 33.42] : [20.5, 29.1]) {
      bar(out, 'frame', a, b, level, 0.28, 0.52, color.spandrel);
    }
  }
  for (const [x, z, w, d] of [
    [-33.95, 24.7, 1.82, 8.2],
    [-4.05, 26.7, 3.55, 5.45],
    [32.7, -10.95, 3.18, 4.15],
    [33.28, -37.65, 1.78, 3.7],
  ]) {
    B(out, 'frame', x, 9.29, z, w, 27.81, d, color.frame);
  }
  B(out, 'frame', -19.02, 35.7, 28.65, 31.2, 1.4, 2.06, color.frame);
  B(out, 'frame', 33.31, 35.7, -24.45, 2, 1.4, 27.92, color.frame);
  if (!detail) return;
  B(out, 'frame', -20.5, 16.7, 28.32, 8.8, 0.58, 0.7, color.spandrel);
  B(out, 'frame', -24.6, 17.1, 28.31, 0.57, 9.2, 0.68, color.spandrel);
  B(out, 'frame', 33.05, 17.4, -25.7, 0.67, 9.4, 0.55, color.spandrel);
  B(out, 'frame', 33.02, 16.78, -27.94, 0.69, 0.6, 8.5, color.spandrel);
  if (detail === 2) {
    for (let x = -32.0; x < -6; x += 1.35)
      B(out, 'frame', x, 37.05, 28.2, 0.18, 0.29, 2.28, color.column);
    for (let z = -36.7; z < -13; z += 1.35)
      B(out, 'frame', 32.24, 37.04, z, 2.28, 0.29, 0.18, color.column);
  }
}
function entranceCorner(out, detail) {
  const profile = [
    [-2.35, 22.15],
    [6.4, 22.15],
    [16.23, 20.42],
    [24.53, 14.35],
    [27.12, 6.3],
    [27.12, -10.2],
  ];
  B(out, 'wall', 10.5, 9.25, 2.75, 24.97, 25.98, 23.1, color.wall);
  B(out, 'wall', 21.55, 9.25, -7.45, 10.38, 25.98, 12.0, color.wall);
  for (let i = 0; i < profile.length - 1; i++) {
    const [p, q] = profile.slice(i, i + 2);
    screens(
      out,
      p,
      q,
      y.upperBase,
      y.upperGlass,
      i === 0 || i === 4 ? 7 : 5,
      6,
      detail,
      color.glass,
    );
    for (const level of detail ? [13.06, 17.29, 21.56, 25.83, 30.12] : [17.29, 25.83]) {
      bar(out, 'frame', p, q, level, 0.84, 0.77, color.spandrel);
    }
  }
  B(out, 'roof', 10.4, 35.07, 2.72, 25.5, 1.08, 23.35, color.roof);
  B(out, 'roof', 21.55, 35.07, -7.15, 10.1, 1.08, 17.07, color.roof);
  B(out, 'frame', -2.66, y.upperBase, 28.6, 2.6, 28.95, 2.9, color.frame);
  B(out, 'frame', 32.67, y.upperBase, 28.25, 3.55, 28.55, 3.1, color.column);
  B(out, 'frame', 15.28, 36.66, 28.78, 37.02, 1.57, 2.01, color.frame);
  B(out, 'frame', 33.24, 36.66, 8.25, 2.09, 1.57, 39.95, color.frame);
  const span = [-3.07, 33.15],
    length = [-10.85, 28.7];
  const countX = detail === 2 ? 12 : detail === 1 ? 8 : 3,
    countZ = detail === 2 ? 13 : detail === 1 ? 9 : 3;
  for (let i = 0; i <= countX; i++) {
    const x = along(...span, i / countX);
    B(
      out,
      'frame',
      x,
      36.78,
      8.93,
      i % (detail === 2 ? 3 : 2) === 0 ? 0.46 : 0.22,
      0.45,
      39.57,
      color.column,
    );
  }
  for (let j = 0; j <= countZ; j++) {
    const z = along(...length, j / countZ);
    B(
      out,
      'frame',
      15.1,
      36.78,
      z,
      36.27,
      0.45,
      j % (detail === 2 ? 3 : 2) === 0 ? 0.46 : 0.22,
      color.column,
    );
  }
  if (detail) {
    for (let i = 0; i < countX; i++)
      for (let j = 0; j < countZ; j++) {
        if (detail === 1 && (i + j) % 3 !== 0) continue;
        const p = at([along(...span, i / countX), along(...length, j / countZ)], 36.99);
        const q = at([along(...span, (i + 1) / countX), along(...length, (j + 1) / countZ)], 36.99);
        beam(out, 'trim', p, q, 0.15, 0.15, color.reed);
      }
  }
}

function southwestAtrium(out, detail) {
  const a = [-31.4, -36.7],
    b = [-31.4, -9],
    atRoofA = [-35.17, -36.7],
    atRoofB = [-35.17, -9];
  const base = 8.88,
    top = 35.17;
  face(
    out,
    'glass',
    [at(a, base), at(b, base), at(atRoofB, top), at(atRoofA, top)],
    color.glassDeep,
  );
  face(
    out,
    'glass',
    [at([-19.3, -39.12], base), at(a, base), at(atRoofA, top), at([-19.3, -39.12], top)],
    color.glassSoft,
  );
  face(
    out,
    'wall',
    [at(b, base), at([-20.05, -8.95], base), at([-20.05, -8.95], top), at(atRoofB, top)],
    color.wall,
  );
  B(out, 'frame', -21.0, 34.95, -23.7, 28.36, 1.12, 30.2, color.roof);
  B(out, 'wall', -27.8, 9.1, -9.9, 14.2, 25.94, 2.16, color.wall);
  if (!detail) return;
  const bars = detail === 2 ? 13 : 8;
  for (let i = 0; i <= bars; i++) {
    const u = i / bars,
      p = alongPlan(a, b, u),
      q = alongPlan(atRoofA, atRoofB, u);
    p[0] -= 0.042;
    q[0] -= 0.042;
    beam(out, 'trim', at(p, base), at(q, top), 0.14, 0.14, color.metal);
  }
  for (let j = 1; j < 7; j++) {
    const t = j / 7,
      h = along(base, top, t);
    const p = alongPlan(a, atRoofA, t),
      q = alongPlan(b, atRoofB, t);
    p[0] -= 0.055;
    q[0] -= 0.055;
    bar(out, 'trim', p, q, h, 0.16, 0.14, color.metal);
  }
}

const hallShell = [
  [-78.4, -72.5],
  [-83.6, -63.3],
  [-86.9, -54.6],
  [-87.3, -44.5],
  [-85.4, -34.3],
  [-81.1, -25.2],
  [-77.7, -20.7],
  [-42.8, -20.7],
  [-42.8, -71.4],
];
const northLink = [
  [-47, -71.1],
  [-11.2, -70.9],
  [-7.4, -66],
  [-3.7, -60],
  [-1, -52.6],
  [0.45, -38.8],
  [-43.4, -36.7],
  [-47, -48.5],
];

function hallPrism(out, polygon, bottom, top, wall, roof) {
  const signedArea = polygon.reduce((total, p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    return total + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const points = signedArea > 0 ? [...polygon].reverse() : polygon;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    strip(out, 'wall', a, b, bottom, top, wall);
  }
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    points.map((p) => at(p, top)),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    roof,
  );
}

function auditorium(out, detail) {
  hallPrism(out, hallShell, -1.65, 7.07, color.frame, color.roof);
  hallPrism(out, northLink, -1.6, 6.64, color.wall, color.roof);
  B(out, 'wall', -60.7, -1.55, -10.32, 34.3, 7.77, 25.6, color.wall);
  B(out, 'roof', -60.65, 6.22, -9.1, 34.45, 0.19, 25.35, color.greenRoof);
  B(out, 'wall', -39.27, -0.9, -16.15, 8.7, 7.18, 14.2, color.frame);
  B(out, 'wall', -39.99, -0.3, 15.9, 6.1, 7.83, 10.58, color.frame);
  if (detail) B(out, 'roof', -40.25, 7.51, 15.95, 6.6, 0.34, 11.25, color.roof);
  if (detail) {
    B(out, 'wall', -54.85, 6.39, -69.7, 7.2, 2.37, 4.15, color.frame);
    B(out, 'wall', -16.38, 6.65, -65.05, 8.0, 2.41, 5.5, color.wall);
  }
  // Roof amphitheatre: rows concentric with the circle fitted to the mapped curved west wall of
  // OSM way 1128434720 (centre [-43.79, -46.81], radius 43.97 m in this frame). Rows run from 12 m
  // out to 3 m inside that wall, over the mapped arc's 0.644 rad half-span less 0.1 rad. The stage
  // keeps its earlier offsets from the rows' centre.
  const center = [-43.79, -46.81];
  B(out, 'floor', center[0] - 7.75, 7.03, center[1] - 0.69, 9.1, 0.31, 16.23, color.shadow);
  if (detail)
    B(out, 'frame', center[0] - 3.1, 7.05, center[1] - 0.85, 0.34, 0.77, 16.0, color.frame);
  if (detail) {
    screens(out, [-77.56, -19.99], [-44.2, -19.99], 1.15, 5.87, 10, 1, detail, color.glassDeep);
    screens(out, [-71.7, 2.55], [-49.5, 2.55], 0.79, 4.9, 9, 1, detail, color.glassDeep);
  }

  const arc = (r, a) => [center[0] - r * Math.cos(a), center[1] + r * Math.sin(a)];
  const segments = detail === 2 ? 14 : detail === 1 ? 7 : 4,
    rows = detail === 2 ? 13 : detail === 1 ? 8 : 4;
  const inner = 12,
    outer = 41,
    angle = 0.544;
  const radial = (row) => along(inner, outer, row / rows);
  for (let row = 0; row < rows; row++) {
    const r0 = radial(row),
      r1 = radial(row + 1);
    const rise = detail === 2 ? 0.235 : 3.15 / rows;
    const level = 7.08 + row * rise;
    const band = Math.min(0.88, (r1 - r0) * 0.31);
    for (let i = 0; i < segments; i++) {
      const a = along(-angle, angle, i / segments),
        b = along(-angle, angle, (i + 1) / segments);
      const p = arc(r0, a),
        q = arc(r0, b),
        u = arc(r1, b),
        v = arc(r1, a);
      face(out, 'roof', [at(v, level), at(u, level), at(q, level), at(p, level)], color.greenRoof);
      const f = arc(r1 - band, a),
        g = arc(r1 - band, b),
        seat = level + rise;
      face(out, 'frame', [at(v, seat), at(u, seat), at(g, seat), at(f, seat)], color.spandrel);
      face(out, 'wall', [at(g, level), at(f, level), at(f, seat), at(g, seat)], color.shadow);
      if (row === rows - 1) {
        face(out, 'wall', [at(v, 7.07), at(u, 7.07), at(u, seat), at(v, seat)], color.frame);
      }
    }
    for (const sign of [-1, 1]) {
      const p = arc(r0, sign * angle),
        q = arc(r1, sign * angle);
      const from = sign < 0 ? p : q,
        to = sign < 0 ? q : p;
      face(
        out,
        'wall',
        [at(from, 7.07), at(to, 7.07), at(to, level), at(from, level)],
        color.frame,
      );
    }
  }
  if (!detail) return;
  for (let i = 0; i < segments; i++) {
    const a = arc(outer + 0.5, along(-angle, angle, i / segments)),
      b = arc(outer + 0.5, along(-angle, angle, (i + 1) / segments));
    bar(out, 'frame', a, b, 9.9, 0.66, 0.38, color.frame);
  }
  if (detail === 2) {
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const r = inner + 0.3 + (i * (outer - inner - 2.4)) / 12,
          level = 7.08 + (i + 1) * 0.235;
        const a = arc(r, sign * (angle - 0.04)),
          b = arc(r + 2.13, sign * (angle - 0.015));
        bar(out, 'floor', a, b, level, 0.13, 0.7, color.tread);
      }
    }
  }
}

function build(out, detail) {
  porch(out, detail);
  readingWings(out, detail);
  entranceCorner(out, detail);
  southwestAtrium(out, detail);
  auditorium(out, detail);
  if (!detail) return;
  B(out, 'roof', 2.4, 35.96, -22.3, 15.75, 1.08, 5.1, color.wall);
  B(out, 'roof', -18.95, 35.97, -16.8, 7.2, 1.02, 8.24, color.wall);
  B(out, 'roof', 11.45, 35.96, -31.45, 7.7, 1.31, 6.11, color.wall);
  B(out, 'roof', 28.25, 35.95, -28.4, 4.65, 1.11, 8.8, color.wall);
  B(out, 'roof', -20.1, 9.32, -36.2, 12.6, 0.24, 5.2, color.greenRoof);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
