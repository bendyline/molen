/** San Carlos Borromeo convent and the attached east-facing church at San Lorenzo. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plan = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.87, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93, metallic: 0 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85, metallic: 0.12 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85, metallic: 0 },
};
const colors = {
  wall: rgb('e7dbc0'),
  trim: rgb('cbb481'),
  roof: rgb('a57b60'),
  base: rgb('b9ad91'),
  iron: rgb('685f49'),
  dark: rgb('4b4c41'),
};
const wood = rgb('675341');
const churchPlaster = rgb('f0ece0'),
  churchOchre = rgb('ccae73'),
  churchTimber = rgb('38322a'),
  clockFace = rgb('302f28'),
  medallionRim = rgb('654438');
const {
  nativeRing: ring,
  courts,
  church,
  foundationBottom,
  floor,
  conventEave,
  churchEave,
  bellTowerTop,
} = plan;
const v = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const block = (o, k, x0, y0, z0, x1, y1, z1, color = colors[k]) =>
  box(o, k, [x0, y0, z0], [x1, y1, z1], color);
function face(o, k, points, expected, color = colors[k]) {
  let n = normalFor(...points);
  if (n.reduce((sum, value, i) => sum + value * expected[i], 0) < 0) {
    points = [...points].reverse();
    n = normalFor(...points);
  }
  if (points.length === 4) quad(o, k, points, n, color);
  else o.addConvexPolygon(k, 'palette:#ffffff', points, n, ([x, y]) => [x, y], color);
}
function winding(loop) {
  return Math.sign(
    loop.reduce((sum, [x, z], i) => {
      const [a, b] = loop[(i + 1) % loop.length];
      return sum + x * b - z * a;
    }, 0),
  );
}
function edge(a, b, sign) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const normal = [(sign * (b[1] - a[1])) / length, 0, (sign * (a[0] - b[0])) / length];
  const point = (u, y, d = 0) => {
    const [x, z] = mix(a, b, u / length);
    return [x + normal[0] * d, y, z + normal[2] * d];
  };
  return { normal, length, point };
}
function panel(o, k, side, u0, y0, u1, y1, d = 0, color = colors[k]) {
  const { point: p, normal } = side;
  face(o, k, [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)], normal, color);
}
function wallBand(o, k, loop, low, high, inward = false, color = colors[k]) {
  const sign = winding(loop) * (inward ? -1 : 1);
  for (let i = 0; i < loop.length; i++) {
    const s = edge(loop[i], loop[(i + 1) % loop.length], sign);
    panel(o, k, s, 0, low, s.length, high, 0, color);
  }
}
function cap(o, k, loop, inner, y, up) {
  const outline = winding(loop) > 0 ? loop : [...loop].reverse();
  const holes = inner.map((h) => (winding(h) < 0 ? h : [...h].reverse()));
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      outline,
      holes,
      () => y,
      [0, up, 0],
      (p) => p,
      colors[k],
    )
  )
    throw Error('Cannot cap the convent and its mapped courts');
  const mesh = b.finalize();
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const points = Array.from(mesh.indices.slice(i, i + 3), (j) =>
      Array.from(mesh.positions.slice(j * 3, j * 3 + 3)),
    );
    face(o, k, points, [0, up, 0]);
  }
}
function arches(o, k, s, u, y, w, h, d, steps, color = colors[k]) {
  const r = w / 2,
    shoulder = y + h - r;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (Math.PI * i) / steps;
    return s.point(u + r * Math.cos(t), shoulder + r * Math.sin(t), d);
  });
  face(o, k, [s.point(u - r, y, d), s.point(u + r, y, d), ...arc], s.normal, color);
}
function cloister(o, court, lod) {
  const center = court[0].map((_, i) => court.reduce((sum, p) => sum + p[i], 0) / court.length);
  const offset = (p, n) => p.map((value, i) => value + Math.sign(value - center[i]) * n);
  const outer = court.map((p) => offset(p, 3.0)),
    ridge = court.map((p) => offset(p, 1.54));
  const sign = -winding(court);
  for (let i = 0; i < court.length; i++) {
    const j = (i + 1) % court.length;
    face(
      o,
      'roof',
      [
        v(court[i], conventEave),
        v(court[j], conventEave),
        v(ridge[j], conventEave + 1.55),
        v(ridge[i], conventEave + 1.55),
      ],
      [0, 1, 0],
    );
    face(
      o,
      'roof',
      [
        v(ridge[i], conventEave + 1.55),
        v(ridge[j], conventEave + 1.55),
        v(outer[j], conventEave),
        v(outer[i], conventEave),
      ],
      [0, 1, 0],
    );
    const s = edge(court[i], court[j], sign);
    panel(o, 'wall', s, 0, floor, s.length, conventEave);
    if (!lod) continue;
    const bays = Math.max(2, Math.round(s.length / (lod > 1 ? 3.0 : 4.4)));
    const spacing = s.length / bays;
    const steps = lod === 3 ? 9 : 6;
    for (let n = 0; n < bays; n++) {
      const u = spacing * (n + 0.5),
        width = Math.min(2.07, spacing * 0.76);
      arches(o, 'trim', s, u, floor + 0.12, width + 0.2, 2.96, 0.055, steps);
      arches(o, 'dark', s, u, floor + 0.19, width, 2.78, 0.072, steps, rgb('777060'));
      if (lod > 1) {
        const x = spacing * n + 0.16;
        panel(o, 'wall', s, x - 0.13, floor + 0.11, x + 0.13, 3.08, 0.105);
      }
    }
  }
}
function squareTier(o, k, x, z, layers, color = colors[k]) {
  const rings = layers.map(([y, w, d = w]) => [
    [x - w, y, z - d],
    [x - w, y, z + d],
    [x + w, y, z + d],
    [x + w, y, z - d],
  ]);
  loft(o, k, rings, color);
}
function ellipse(o, k, s, x, y, width, height, depth, sides, color) {
  const points = Array.from({ length: sides }, (_, i) => {
    const theta = (i * 2 * Math.PI) / sides;
    return s.point(x + (width * Math.cos(theta)) / 2, y + (height * Math.sin(theta)) / 2, depth);
  });
  face(o, k, points, s.normal, color);
}
function finial(o, x, y, z, size, lod) {
  const sides = lod > 1 ? 10 : 6;
  const layers = [
    [0, 0.4],
    [0.2, 0.92],
    [0.47, 1],
    [0.78, 0.78],
    [0.9, 0.39],
  ];
  const rings = layers.map(([height, radius]) =>
    Array.from({ length: sides }, (_, i) => {
      const theta = (i * -2 * Math.PI) / sides;
      return [
        x + size * radius * Math.cos(theta),
        y + size * height * 2,
        z + size * radius * Math.sin(theta),
      ];
    }),
  );
  loft(o, 'trim', rings, churchOchre);
  face(o, 'trim', rings.at(-1), [0, 1, 0], churchOchre);
}
function tower(o, lod) {
  const x = (church[3][0] + church[4][0]) / 2,
    z = (church[2][1] + church[3][1]) / 2;
  const width = (church[4][0] - church[3][0]) / 2,
    depth = (church[3][1] - church[2][1]) / 2,
    front = z + depth;
  const trimHeight = [10.1, 15.64, 20.71];
  squareTier(
    o,
    'wall',
    x,
    z,
    [
      [floor, width, depth],
      [10.18, width, depth],
      [15.55, width - 0.19, depth - 0.1],
      [20.77, width - 0.36, depth - 0.27],
    ],
    churchPlaster,
  );
  for (const y of trimHeight)
    squareTier(
      o,
      'trim',
      x,
      z,
      [
        [y - 0.2, width + 0.12 - (y - 10) * 0.025, depth + 0.12 - (y - 10) * 0.025],
        [y + 0.14, width + 0.12 - (y - 10) * 0.025, depth + 0.12 - (y - 10) * 0.025],
      ],
      churchOchre,
    );
  squareTier(
    o,
    'wall',
    x,
    z,
    [
      [20.71, 2.55, 2.24],
      [22.13, 2.48, 2.16],
      [22.24, 2.49, 2.17],
      [22.53, 2.08, 1.81],
      [22.97, 1.76, 1.5],
      [23.48, 1.64, 1.4],
      [27.44, 0.4, 0.33],
      [27.59, 0.24, 0.18],
    ],
    churchPlaster,
  );
  squareTier(
    o,
    'trim',
    x,
    z,
    [
      [22.08, 2.55, 2.23],
      [22.25, 2.55, 2.23],
    ],
    churchOchre,
  );
  finial(o, x, 27.59, z, 0.21, lod);
  const frontSide = edge([x - width, front], [x + width, front], -1);
  arches(o, 'trim', frontSide, width, 0.54, 2.58, 4.06, 0.045, 8, churchOchre);
  arches(o, 'wall', frontSide, width, 0.59, 2.26, 3.79, 0.061, 8, churchPlaster);
  arches(o, 'trim', frontSide, width, 5.58, 2.01, 3.68, 0.075, 8, churchOchre);
  arches(o, 'dark', frontSide, width, 5.71, 1.55, 3.38, 0.093, 8, churchTimber);
  const louver = edge([x - width, front - 0.02], [x + width, front - 0.02], -1);
  arches(o, 'trim', louver, width, 11.03, 2.11, 3.42, 0.076, 8, churchOchre);
  arches(o, 'dark', louver, width, 11.17, 1.67, 3.1, 0.097, 8, churchTimber);
  const clock = edge([x - width, front - 0.11], [x + width, front - 0.11], -1);
  arches(o, 'trim', clock, width, 16.27, 2.34, 3.56, 0.041, 8, churchOchre);
  arches(o, 'wall', clock, width, 16.43, 2.01, 3.26, 0.061, 8, churchPlaster);
  panel(o, 'dark', clock, width - 0.62, 16.47, width + 0.62, 18.04, 0.079, churchTimber);
  ellipse(o, 'dark', clock, width, 18.74, 1.55, 1.55, 0.091, lod > 1 ? 18 : 10, clockFace);
  if (lod) {
    for (const dx of [-2.17, 2.17]) {
      panel(
        o,
        'trim',
        louver,
        width + dx - 0.14,
        10.73,
        width + dx + 0.14,
        14.96,
        0.075,
        churchOchre,
      );
      panel(
        o,
        'trim',
        clock,
        width + dx - 0.14,
        15.98,
        width + dx + 0.14,
        20.12,
        0.075,
        churchOchre,
      );
    }
    panel(o, 'trim', clock, width - 0.026, 18.71, width + 0.026, 19.22, 0.104, churchPlaster);
    panel(o, 'trim', clock, width - 0.33, 18.7, width + 0.028, 18.77, 0.104, churchPlaster);
  }
  block(o, 'iron', x - 0.037, 27.96, z - 0.032, x + 0.037, bellTowerTop, z + 0.032, clockFace);
  block(o, 'iron', x - 0.25, 28.27, z - 0.032, x + 0.25, 28.34, z + 0.032, clockFace);
}
// The 2011 close exterior shows pale paving at the three doors and a narrow darker approach.
function churchEntryPaving(o, front) {
  const x = [-49.26, -44.34, -40.89, -36.0];
  const apronFront = front - 0.082;
  const apronEdge = front + 1.88;
  const pavementEnd = front + 10;
  const sillPlane = (u) => 0.72 - (u + 42.615) * (0.29 / 8.9865);
  const edgePlane = (u) => sillPlane(u) - 0.048;
  const toePlane = (u) => 0.8 - (u + 42.615) * 0.034;
  const slab = rgb('ccc1aa');
  const path = rgb('a5917a');
  const lowerSupport = -0.38;
  function strip(left, right, rear, forward, rearY, forwardY, color) {
    const p = [
      [left, rearY(left), rear],
      [right, rearY(right), rear],
      [right, forwardY(right), forward],
      [left, forwardY(left), forward],
    ];
    face(o, 'base', p, [0, 1, 0], color);
    const underside = p.map(([u, , z]) => [u, lowerSupport, z]);
    face(o, 'base', underside, [0, -1, 0]);
  }
  const landingPlane = (u) => sillPlane(u) - 0.034;
  for (let i = 0; i < x.length - 1; i++) {
    strip(x[i], x[i + 1], apronFront, apronEdge, landingPlane, edgePlane, slab);
  }
  strip(x[1], x[2], apronEdge, pavementEnd, edgePlane, toePlane, path);
  const perimeter = [
    [x[0], apronFront, landingPlane],
    [x[3], apronFront, landingPlane],
    [x[3], apronEdge, edgePlane],
    [x[2], apronEdge, edgePlane],
    [x[2], pavementEnd, toePlane],
    [x[1], pavementEnd, toePlane],
    [x[1], apronEdge, edgePlane],
    [x[0], apronEdge, edgePlane],
  ];
  for (let i = 0; i < perimeter.length; i++) {
    const [u, z, heightA] = perimeter[i];
    const [v, w, heightB] = perimeter[(i + 1) % perimeter.length];
    const normal = [w - z, 0, u - v];
    face(
      o,
      'base',
      [
        [u, heightA(u), z],
        [v, heightB(v), w],
        [v, lowerSupport, w],
        [u, lowerSupport, z],
      ],
      normal,
      slab,
    );
  }
}
function nave(o, lod) {
  const x0 = church[4][0],
    x1 = church[5][0],
    back = church[0][1],
    front = (church[4][1] + church[5][1]) / 2;
  const center = (x0 + x1) / 2,
    ridge = 13.4;
  wallBand(o, 'base', church, foundationBottom, floor);
  wallBand(o, 'wall', church, floor, churchEave, false, churchPlaster);
  churchEntryPaving(o, front);
  const a = [x0, churchEave, front],
    b = [x1, churchEave, front],
    c = [church[6][0], churchEave, back],
    d = [church[0][0], churchEave, back];
  const p = [center, ridge, front + 0.09],
    q = [(c[0] + d[0]) / 2, ridge, back];
  face(o, 'roof', [a, d, q, p], [0, 1, 0]);
  face(o, 'roof', [b, p, q, c], [0, 1, 0]);
  face(o, 'wall', [a, b, p], [0, 0, 1], churchPlaster);
  face(o, 'wall', [c, d, q], [0, 0, -1], churchPlaster);
  const s = edge([x0, front], [x1, front], -1);
  const w = s.length;
  panel(o, 'trim', s, 0, 4.71, w, 5.02, 0.1, churchOchre);
  panel(o, 'trim', s, 0, churchEave - 0.33, w, churchEave + 0.035, 0.18, churchOchre);
  const apex = [center, ridge, front + 0.15];
  for (const [start, end] of [
    [a, apex],
    [b, apex],
  ]) {
    const u = [start[0], start[1] + 0.04, front + 0.17],
      t = [end[0], end[1] + 0.04, front + 0.17];
    face(
      o,
      'trim',
      [u, t, [t[0], t[1] - 0.25, t[2]], [u[0], u[1] - 0.25, u[2]]],
      [0, 0, 1],
      churchOchre,
    );
  }
  // The shallow door lips follow the paired approach crossfall at the facade.
  for (const [t, threshold, doorHalf, doorTop] of [
    [0.17, 0.865, 0.92, 3.76],
    [0.5, 0.72, 1.21, 3.73],
    [0.83, 0.575, 0.92, 3.76],
  ]) {
    const u = w * t;
    arches(o, 'trim', s, u, threshold, 3.4, 4.55 - threshold, 0.035, 8, churchOchre);
    arches(o, 'wall', s, u, threshold, 3.08, 4.34 - threshold, 0.048, 8, churchPlaster);
    panel(o, 'dark', s, u - doorHalf, threshold, u + doorHalf, doorTop, 0.063, churchTimber);
    arches(o, 'trim', s, u, 5.66, 2.37, 3.51, 0.073, 8, churchOchre);
    arches(o, 'dark', s, u, 5.79, 1.71, 3.18, 0.091, 8, churchTimber);
    if (lod) {
      panel(o, 'iron', s, u - 0.021, threshold, u + 0.021, doorTop, 0.079, clockFace);
      panel(o, 'trim', s, u - 0.037, 5.79, u + 0.037, 8.5, 0.104);
    }
  }
  for (const t of [0.02, 0.334, 0.666, 0.98]) {
    const u = w * t;
    panel(o, 'trim', s, u - 0.24, 0.38, u + 0.24, churchEave - 0.35, 0.11, churchOchre);
    if (lod) panel(o, 'trim', s, u - 0.35, churchEave - 0.77, u + 0.35, churchEave - 0.43, 0.14);
  }
  const ovalSides = lod > 1 ? 16 : 8;
  ellipse(o, 'dark', s, w / 2, 11.44, 1.64, 2.01, 0.105, ovalSides, medallionRim);
  ellipse(o, 'wall', s, w / 2, 11.44, 1.25, 1.63, 0.116, ovalSides, rgb('b9b4a5'));
  panel(o, 'wall', s, w / 2 - 0.063, 10.87, w / 2 + 0.063, 12.02, 0.129, churchPlaster);
  panel(o, 'wall', s, w / 2 - 0.38, 11.49, w / 2 + 0.38, 11.62, 0.129, churchPlaster);
  finial(o, center, ridge, front + 0.09, 0.14, lod);
  block(
    o,
    'iron',
    center - 0.035,
    ridge + 0.24,
    front + 0.06,
    center + 0.035,
    ridge + 1.2,
    front + 0.12,
  );
  block(
    o,
    'iron',
    center - 0.25,
    ridge + 0.8,
    front + 0.06,
    center + 0.25,
    ridge + 0.87,
    front + 0.12,
  );
  if (lod) {
    for (const side of [edge(church[0], church[1], 1), edge(church[5], church[6], 1)]) {
      for (const t of [0.14, 0.3, 0.48, 0.65, 0.82]) {
        const u = side.length * t;
        arches(o, 'trim', side, u, 5.07, 1.39, 3.42, 0.032, 6);
        arches(o, 'dark', side, u, 5.19, 1.05, 3.15, 0.049, 6);
      }
    }
  }
}
export function buildHouse(o, _frame, lod = 3) {
  wallBand(o, 'base', ring, foundationBottom, floor);
  wallBand(o, 'wall', ring, floor, conventEave);
  for (const court of courts) {
    wallBand(o, 'base', court, foundationBottom, floor, true);
    cloister(o, court, lod);
  }
  cap(o, 'roof', ring, courts, conventEave, 1);
  if (lod) cap(o, 'base', ring, courts, foundationBottom, -1);
  if (lod)
    for (let i = 0; i < ring.length; i++) {
      const s = edge(ring[i], ring[(i + 1) % ring.length], winding(ring));
      if (s.length < 6) continue;
      const n = Math.round(s.length / 4.7);
      for (let j = 0; j < n; j++) {
        const u = (s.length * (j + 0.5)) / n;
        panel(o, 'trim', s, u - 0.56, 1.74, u + 0.56, 3.62, 0.026);
        panel(o, 'dark', s, u - 0.42, 1.87, u + 0.42, 3.43, 0.044, wood);
      }
    }
  nave(o, lod);
  tower(o, lod);
}
export const houseSkyline = (mesh, frame) => buildHouse(mesh, frame, 0);
export const houseDistrict = (mesh, frame) => buildHouse(mesh, frame, 1);
export const houseStreet = (mesh, frame) => buildHouse(mesh, frame, 2);
export const houseCloseup = (mesh, frame) => buildHouse(mesh, frame, 3);
const camera = [-104, 62, 135],
  lookAt = [-3, 8, 5];
const modelPath = 'content/worldgen/source/places/6d/6dh/san_carlos_convent';
export const houseModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Franciscan convent complex with four open courtyards, a cream-and-ochre church front and a tall square bell tower.',
  camera,
  lookAt,
  portableGroundY: 0,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'plaster_lime',
    'stone_sandstone',
    'tile_ceramic',
    'concrete_plain',
    'metal_painted',
  ],
  qaCameras: [
    {
      name: 'east-church-front-and-south-bell-tower',
      position: [-49, 9, 100],
      lookAt: [-46, 13.5, 54],
    },
    { name: 'four-convent-courtyards', position: [77, 92, 12], lookAt: [0, 4, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-convent-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: modelPath + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.25,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.15, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.061, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.023, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original deterministic geometry under the repository license. The published Qualla exterior photograph by Belgrano was released into the public domain. Map geometry attributed to OpenStreetMap contributors under ODbL.',
};
