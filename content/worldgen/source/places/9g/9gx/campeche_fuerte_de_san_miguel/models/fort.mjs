import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  coping: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.97 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.85 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
};
const [sand, cream, aged, white, ochre, gold, mottled, grass, grassDry, dark, wood, iron] = [
  'bbb298',
  'd8cfb9',
  '9e9581',
  'e4d9c0',
  'bb9349',
  'd4ad59',
  'b6a78b',
  '89945c',
  '92946b',
  '3d403a',
  '7e6752',
  '675844',
].map(rgb);
const { rampart, court, moat, entrance, bridge } = site;
const top = 4.86;
const stoneBase = -7.08;
const courtyardY = 0.19;
const groundFloor = ([x, z]) => -5.69 + z * 0.039 + x * 0.006;
const face = (a, b) => wallFace(a, b);
const panel = (o, s, f, x1, x2, y1, y2, d, c) =>
  quad4(o, s, f.P(x1, y1, d), f.P(x2, y1, d), f.P(x2, y2, d), f.P(x1, y2, d), c);
const box = (o, s, f, x1, x2, y1, y2, d1, d2, c) =>
  fbox(o, s, f, x1, x2, y1, y2, d1, d2, c, { bottom: true });
const beam2 = (o, s, a, b, w, c) => beam(o, s, a, b, w, w, c);
const route = (o, s, pts, w, c) => beamPath(o, s, pts, w, w, c);
const cap = (o, s, outer, inner, h, c) => {
  if (
    !withFootprintCaps(o).addCap(
      s,
      'palette:#ffffff',
      outwardRing(outer),
      inner.map((r) => outwardRing(r).reverse()),
      typeof h === 'function' ? h : () => h,
      [0, 1, 0],
      (p) => p,
      c,
    )
  )
    throw new Error('Could not cap the fort footprint');
};
const crest = (o, s, p, y0, y1, c) => extrude(withFootprintCaps(o), s, p, y0, y1, c);
const faceList = (r, inner = false) => {
  const loop = outwardRing(r);
  if (inner) loop.reverse();
  return loop.map((p, i) => ({
    p,
    q: loop[(i + 1) % loop.length],
    f: face(p, loop[(i + 1) % loop.length]),
  }));
};
const gateFace = (a, b) => {
  const f = face(a, b);
  const [dx, dz] = entrance.gateDirection;
  return f.normal[0] * dx + f.normal[1] * dz > 0.95 ? f : face(b, a);
};

function batteredWall(o, a, b, miterA, miterB, lod) {
  const f = face(a, b);
  const q = (p, n, y, d) => [p[0] + n[0] * d, y, p[1] + n[1] * d];
  const risers =
    lod === 0
      ? [
          [stoneBase, 0.36],
          [top, 0],
        ]
      : [
          [stoneBase, 0.54],
          [-2.32, 0.42],
          [0.41, 0.28],
          [3.64, 0.1],
          [top, 0],
        ];
  for (let i = 1; i < risers.length; i++) {
    const [y, d] = risers[i - 1],
      [h, v] = risers[i],
      color = i === 1 ? aged : i % 2 === 0 ? sand : mottled;
    quad4(
      o,
      'limestone',
      q(a, miterA, y, d),
      q(b, miterB, y, d),
      q(b, miterB, h, v),
      q(a, miterA, h, v),
      color,
    );
  }
  if (lod > 1)
    for (const y of [-0.28, 3.86])
      panel(
        o,
        'coping',
        f,
        0.045,
        f.length - 0.045,
        y,
        y + 0.16,
        y > 0 ? 0.112 : 0.362,
        y > 0 ? cream : aged,
      );
}

function parapet(o, f, lod, openingSpan) {
  const y0 = top - 0.025,
    y1 = top + 0.82,
    length = f.length;
  if (length < 0.45) return;
  if (lod === 0) {
    box(o, 'limestone', f, 0.02, length - 0.02, y0, y1, -0.77, 0.088, cream);
    return;
  }
  const n = Math.max(1, Math.round(length / 3.86));
  for (let i = 0; i < n; i++) {
    const t = (i * length) / n,
      v = ((i + 1) * length) / n,
      gap = Math.min(0.72, (v - t) * 0.22);
    const end = (v - gap) * 0.994;
    if (openingSpan && Math.abs((t + end) / 2 - openingSpan) < 1.8) continue;
    const x0 = t + 0.031;
    box(o, 'limestone', f, x0, end, y0, y1, -0.82, 0.133, sand);
    box(o, 'coping', f, x0 - 0.022, end + 0.021, y1 - 0.07, y1 + 0.075, -0.893, 0.166, cream);
    if (lod === 3) {
      const y = y0 + 0.24,
        d = -0.93;
      quad4(
        o,
        'paving',
        f.P(x0, y, d - 0.67),
        f.P(end, y, d - 0.67),
        f.P(end, y1 - 0.06, d),
        f.P(x0, y1 - 0.06, d),
        mottled,
      );
    }
  }
}
function exterior(o, lod) {
  const points = outwardRing(rampart);
  const normals = points.map((p, i) => face(p, points[(i + 1) % points.length]).normal);
  const atGate = (p) => entrance.outside.some((q) => p[0] === q[0] && p[1] === q[1]);
  const corners = points.map((p, i) => {
    if (atGate(p)) return [0, 0];
    const a = normals[(i + points.length - 1) % points.length],
      b = normals[i];
    const norm = Math.max(0.42, 1 + a[0] * b[0] + a[1] * b[1]);
    return [(a[0] + b[0]) / norm, (a[1] + b[1]) / norm];
  });
  for (const [i, a] of points.entries()) {
    const b = points[(i + 1) % points.length];
    if (
      entrance.outsideEdges.some(
        ([p, q]) =>
          (a.every((v, i) => v === p[i]) && b.every((v, i) => v === q[i])) ||
          (a.every((v, i) => v === q[i]) && b.every((v, i) => v === p[i])),
      )
    )
      continue;
    const f = face(a, b);
    batteredWall(o, a, b, corners[i], corners[(i + 1) % points.length], lod);
    parapet(o, f, lod);
  }
}
function doorway(o, f, u, y0, topY, h, w, lod, outside) {
  const r = w / 2,
    n = [3, 5, 8, 13][lod],
    rise = Math.min(r * 0.91, h * 0.48);
  const ys = y0 + h - rise;
  panel(
    o,
    outside ? 'limestone' : 'plaster',
    f,
    0,
    u - r,
    outside ? stoneBase : courtyardY,
    topY,
    0,
    outside ? sand : gold,
  );
  panel(
    o,
    outside ? 'limestone' : 'plaster',
    f,
    u + r,
    f.length,
    outside ? stoneBase : courtyardY,
    topY,
    0,
    outside ? sand : gold,
  );
  if (outside) panel(o, 'limestone', f, u - r, u + r, stoneBase, y0, 0, aged);
  const arc = roundArch(r, n).map(([x, y]) => [u + x, ys + (y * rise) / r]);
  for (let i = 1; i < arc.length; i++) {
    const [a, b] = arc[i - 1],
      [c, d] = arc[i];
    quad4(
      o,
      outside ? 'limestone' : 'plaster',
      f.P(a, b),
      f.P(c, d),
      f.P(c, topY),
      f.P(a, topY),
      outside ? sand : gold,
    );
    if (lod > 0) {
      const R = r + 0.17;
      const raise = 0.22;
      quad4(
        o,
        'coping',
        f.P(a, b, 0.052),
        f.P(c, d, 0.052),
        f.P(u + ((c - u) * R) / r, d + raise, 0.129),
        f.P(u + ((a - u) * R) / r, b + raise, 0.129),
        cream,
      );
    }
  }
  if (lod >= 2) {
    for (const p of [-1, 1])
      box(o, 'coping', f, u + p * r - 0.11, u + p * r + 0.11, y0, ys, 0.0, 0.166, cream);
  }
  return [[u - r, y0], ...arc, [u + r, y0]];
}
function entranceTunnel(o, lod) {
  const { outside, inside, outerU, innerU, width } = entrance;
  const a = gateFace(...outside),
    b = face(...inside);
  const y0 = 0.22,
    h = 3.02;
  const source = doorway(o, a, outerU, y0, top, h, width, lod, true);
  const target = doorway(o, b, innerU, y0, top, h, width, lod, false).reverse();
  parapet(o, a, lod, outerU);
  const floor = [
    a.P(outerU - width / 2, y0, -0.004),
    a.P(outerU + width / 2, y0, -0.004),
    b.P(innerU - width / 2, y0, 0.01),
    b.P(innerU + width / 2, y0, 0.01),
  ];
  quad4(o, 'paving', floor[0], floor[1], floor[2], floor[3], mottled);
  for (let i = 1; i < source.length; i++) {
    const [ax, ay] = source[i - 1],
      [bx, by] = source[i],
      [cx, cy] = target[i],
      [dx, dy] = target[i - 1];
    quad4(
      o,
      'coping',
      a.P(ax, ay, -0.003),
      b.P(dx, dy, -0.002),
      b.P(cx, cy, -0.002),
      a.P(bx, by, -0.003),
      aged,
    );
  }
  if (lod > 1) {
    const w = 0.29;
    for (const s of [-1, 1]) {
      const r = outerU + s * (width * 0.5 + 0.07);
      box(o, 'coping', a, r - w, r + w, 0.17, top - 0.41, -0.033, 0.196, cream);
    }
  }
  if (lod === 3) {
    const z = -0.69;
    for (const side of [-1, 1]) {
      const x = outerU + side * width * 0.49;
      beam2(o, 'iron', a.P(x, y0, z), a.P(x, h + y0 - 0.71, z), 0.068, iron);
      for (let j = 1; j <= 7; j++) {
        const u = x - side * j * 0.108;
        beam2(o, 'iron', a.P(u, y0 + 0.14, z), a.P(u, h + y0 - 0.78, z), 0.027, iron);
      }
    }
  }
}
function courtyards(o, lod) {
  const t = courtyardY;
  cap(o, 'paving', court, [], t - 0.012, mottled);
  for (const { p, q, f } of faceList(court, true)) {
    const isGate = entrance.inside.every((c) => [p, q].some((v) => c.every((w, i) => w === v[i])));
    if (isGate) continue;
    panel(o, 'plaster', f, 0, f.length, t, top, 0, gold);
    if (lod === 0) continue;
    const n = Math.max(2, Math.floor(f.length / 4.34));
    for (let j = 0; j < n; j++) {
      const u = (f.length * (j + 0.5)) / n,
        isDoor = j % 2 === 0;
      if (lod >= 2 && isDoor)
        opening(o, f, u, t + 0.017, 1.29, 2.24, {
          head: 'round',
          glassSlot: 'timber',
          glass: wood,
          frameSlot: 'coping',
          frame: cream,
          frameWidth: 0.14,
          frameDepth: 0.17,
          d: 0.036,
          sill: false,
        });
      else
        panel(
          o,
          isDoor ? 'timber' : 'shadow',
          f,
          u - 0.44,
          u + 0.44,
          isDoor ? t + 0.03 : t + 1.19,
          isDoor ? t + 2.11 : t + 2.58,
          0.041,
          isDoor ? wood : dark,
        );
      if (lod === 3 && !isDoor)
        for (let m = 0; m < 3; m++) {
          const x = u + (m - 1) * 0.23;
          beam2(o, 'iron', f.P(x, t + 1.2, 0.12), f.P(x, t + 2.6, 0.12), 0.041, iron);
        }
    }
    box(o, 'coping', f, 0, f.length, top - 0.219, top + 0.08, -0.22, 0.122, cream);
  }
  if (lod > 0) {
    const rad = lod === 1 ? 7 : lod === 2 ? 10 : 16;
    lathe(
      o,
      'limestone',
      [0.48, 0.78],
      [
        [t, 0.86, 0.86],
        [t + 0.13, 0.84, 0.84],
        [t + 0.51, 0.64, 0.64],
        [t + 0.72, 0.71, 0.71],
      ],
      rad,
      sand,
      { capTop: false },
    );
    lathe(
      o,
      'coping',
      [0.48, 0.78],
      [
        [t + 0.65, 0.71, 0.71],
        [t + 0.82, 0.73, 0.73],
        [t + 0.86, 0.55, 0.55],
      ],
      rad,
      cream,
      { capTop: false },
    );
    lathe(
      o,
      'shadow',
      [0.48, 0.78],
      [
        [t + 0.25, 0.51, 0.51],
        [t + 0.28, 0.51, 0.51],
      ],
      rad,
      dark,
    );
  }
  const walls = faceList(court, true);
  for (const [i, { f }] of walls.entries()) {
    if (i === entrance.courtGateIndex) continue;
    if (i !== 0 && i !== 2) continue;
    const start = 0.91,
      end = f.length - 2.46,
      d0 = 0.21,
      d1 = 2.23;
    const u0 = f.P(start, t, d0),
      u1 = f.P(end, top, d0),
      v0 = f.P(start, t, d1),
      v1 = f.P(end, top, d1);
    quad4(o, 'paving', u0, v0, v1, u1, cream);
    tri(o, 'limestone', v0, f.P(end, t, d1), v1, sand);
    if (lod > 1) {
      const n = lod === 3 ? 14 : 8;
      for (let j = 0; j < n; j++) {
        const u = start + ((end - start) * (j + 0.5)) / n,
          y = t + ((top - t) * (j + 0.5)) / n + 0.03;
        route(o, 'coping', [f.P(u, y, d0 + 0.08), f.P(u, y, d1 - 0.09)], 0.068, mottled);
      }
    }
  }
}
function roofDetails(o, lod) {
  if (lod === 0) return;
  for (const { f } of faceList(court, true)) {
    if (f.length < 8) continue;
    box(o, 'coping', f, 0.39, f.length - 0.39, top + 0.018, top + 0.28, -0.65, -0.07, cream);
    if (lod >= 2)
      for (const t of [0.16, 0.41, 0.69, 0.9]) {
        const at = f.length * t;
        box(o, 'paving', f, at - 0.43, at + 0.43, top + 0.024, top + 0.145, -3.15, -0.66, mottled);
      }
  }
  if (lod > 1)
    for (const [index, [x, z]] of rampart.entries()) {
      if (![0, 3, 9, 11].includes(index)) continue;
      const p = [x * 0.965, z * 0.965];
      lathe(
        o,
        'limestone',
        p,
        [
          [top, 0.63, 0.63],
          [top + 1.62, 0.55, 0.55],
        ],
        lod === 3 ? 12 : 8,
        sand,
      );
      lathe(
        o,
        'coping',
        p,
        [
          [top + 1.55, 0.63, 0.63],
          [top + 1.71, 0.67, 0.67],
          [top + 2.16, 0.36, 0.36],
          [top + 2.3, 0.042, 0.042],
        ],
        lod === 3 ? 12 : 8,
        cream,
      );
    }
}

function moatAndApproach(o, lod) {
  const outer = moat.map((p) => p.slice(0, 2));
  cap(o, 'earth', outer, [rampart], groundFloor, grass);
  const b = outwardRing(outer);
  const grade = new Map(moat.map(([x, z, h]) => [x + ',' + z, h]));
  for (const [i, a] of b.entries()) {
    const q = b[(i + 1) % b.length],
      g = grade.get(a.join(',')),
      h = grade.get(q.join(','));
    const bottomA = groundFloor(a),
      bottomB = groundFloor(q);
    quad4(
      o,
      'limestone',
      [q[0], bottomB, q[1]],
      [a[0], bottomA, a[1]],
      [a[0], g, a[1]],
      [q[0], h, q[1]],
      aged,
    );
    if (lod > 0 && g > bottomA + 0.28 && h > bottomB + 0.28) {
      const f = face(a, q),
        end = f.length;
      quad4(
        o,
        'coping',
        f.P(0, g, 0.036),
        f.P(end, h, 0.036),
        f.P(end, h + 0.15, -0.31),
        f.P(0, g + 0.15, -0.31),
        cream,
      );
    }
  }
  const pts = bridge.map(([x, z, y]) => [x, y, z]);
  const offset = (p, a, b, d) => {
    const x = b[0] - a[0],
      z = b[2] - a[2],
      l = Math.hypot(x, z);
    return [p[0] - (z * d) / l, p[1], p[2] + (x * d) / l];
  };
  const edges = pts.map((p, i) =>
    [-1, 1].map((s) =>
      offset(p, pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)], s * 1.34),
    ),
  );
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = edges[i - 1],
      [c, d] = edges[i];
    quad4(o, 'paving', a, b, d, c, i % 2 === 0 ? cream : mottled);
    for (const [j, [p, q]] of [
      [a, c],
      [b, d],
    ].entries()) {
      const ep = j === 0 ? p : q,
        eq = j === 0 ? q : p;
      quad4(
        o,
        'limestone',
        eq,
        ep,
        [ep[0], ep[1] - 0.24, ep[2]],
        [eq[0], eq[1] - 0.24, eq[2]],
        aged,
      );
      const rim = lod === 0 ? 0.36 : 0.67;
      quad4(o, 'limestone', ep, eq, [eq[0], eq[1] + rim, eq[2]], [ep[0], ep[1] + rim, ep[2]], sand);
      if (lod > 0)
        beam2(o, 'coping', [ep[0], ep[1] + rim, ep[2]], [eq[0], eq[1] + rim, eq[2]], 0.2, cream);
    }
    if (lod >= 2) {
      const center = [
        (a[0] + b[0] + c[0] + d[0]) / 4,
        (a[1] + b[1] + c[1] + d[1]) / 4,
        (a[2] + b[2] + c[2] + d[2]) / 4,
      ];
      beam2(
        o,
        'limestone',
        [center[0], center[1] - 0.18, center[2]],
        [center[0], groundFloor([center[0], center[2]]) - 0.12, center[2]],
        0.63,
        aged,
      );
    }
  }
  if (lod === 3)
    for (const [x, z] of moat.filter((_, i) => i % 2 === 0)) {
      const y = groundFloor([x, z]);
      tri(
        o,
        'earth',
        [x * 0.961, y + 0.015, z * 0.961],
        [x * 0.932, y + 0.013, z * 0.958],
        [x * 0.947, y + 0.012, z * 0.932],
        grassDry,
      );
    }
}

function build(o, lod) {
  moatAndApproach(o, lod);
  exterior(o, lod);
  cap(o, 'paving', rampart, [court], top, cream);
  courtyards(o, lod);
  entranceTunnel(o, lod);
  roofDetails(o, lod);
}

export const buildMaster = outward((o) => build(o, 3), { ground: ['earth', 'paving'], grade: -8 });
export const buildSkyline = outward((o) => build(o, 0), { ground: ['earth', 'paving'], grade: -8 });
export const buildDistrict = outward((o) => build(o, 1), { ground: ['earth', 'paving'], grade: -8 });
export const buildStreet = outward((o) => build(o, 2), { ground: ['earth', 'paving'], grade: -8 });
export const buildCloseup = outward((o) => build(o, 3), { ground: ['earth', 'paving'], grade: -8 });
