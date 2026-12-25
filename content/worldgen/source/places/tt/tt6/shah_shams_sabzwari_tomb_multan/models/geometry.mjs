/** Tomb of Shah Shams Sabzwari, Multan: lower block with a tiled brick front, square second stage with four minarets, octagon and glazed dome. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', metallic: 0, roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.9 },
  tile: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.5 },
  dome: { slot: 'roof', graph: 'plaster_lime', metallic: 0, roughness: 0.45 },
  roof: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'brick', metallic: 0, roughness: 0.94 },
  opening: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Lattice, shade and small metal parts',
    roughness: 0.6,
  },
};

const C = {
  brick: rgb('a4604c'),
  recess: rgb('92513f'),
  ring: rgb('b0725c'),
  joint: rgb('d9c3a8'),
  terrace: rgb('94634f'),
  coping: rgb('a9705a'),
  cream: rgb('e3d2ae'),
  plain: rgb('dccbae'),
  ledge: rgb('6d6250'),
  white: rgb('e9e0cc'),
  navy: rgb('3a4a84'),
  blue: rgb('5583a0'),
  turquoise: rgb('4f9dad'),
  pale: rgb('b4cccb'),
  band: rgb('5f83a6'),
  merlon: rgb('6f8fae'),
  greens: [rgb('87a04c'), rgb('7a9445'), rgb('95ab58'), rgb('6d8a41'), rgb('a3a868')],
  green: rgb('859d4d'),
  collar: rgb('6f4a3c'),
  cap: rgb('b9ab97'),
  gilt: rgb('b28a45'),
  shaft: rgb('d3b7a3'),
  shade: rgb('2f2a28'),
  door: rgb('4b3a30'),
  lattice: rgb('3b97a6'),
  latticeShade: rgb('1f5560'),
  black: rgb('2a2a2d'),
  canopy: rgb('d9cdb0'),
  valance: rgb('2c5a45'),
  roof: rgb('b7a88f'),
  paving: rgb('a08470'),
  front: rgb('986a5f'),
  drum: rgb('8f6a60'),
};

/** Middle of the dome is the origin; +Z is the tiled front, to the west, and +X the south side. */
const FOOT = -2.2;
const FLOOR = 1.45;
const [NORTH, SOUTH, SOUTH2, FRONT, REAR] = [-9.64, 11.68, 12.08, 9.57, -9.4];
const STEP_Z = -1.3;
const [CORNICE, ROOF, PARAPET] = [5.73, 5.95, 6.29];
const [HALF, ROOF2, LEDGE2, PARAPET2] = [6.02, 9.0, 8.89, 9.38];
const [R8, TOP8] = [5.7, 13.58];
const EIGHTH = Math.PI / 8;
const A8 = R8 * Math.cos(EIGHTH);
const SIDE8 = R8 * Math.sin(EIGHTH);
const TERRACE = 14.08;
const STAIR = [-0.35, 1.9];
/** Outline moved out by d; the ring runs counterclockwise seen from above. */
function offset(ring, d) {
  if (!d) return ring;
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n];
    const b = ring[(i + 1) % n];
    const u = Math.hypot(p[0] - a[0], p[1] - a[1]);
    const v = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const m = [-(p[1] - a[1]) / u, (p[0] - a[0]) / u];
    const k = [-(b[1] - p[1]) / v, (b[0] - p[0]) / v];
    const s = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / s, p[1] + ((m[1] + k[1]) * d) / s];
  });
}

/** A molding run round a closed outline: profile points are [out from the wall, height]. */
function sweep(out, slot, ring, profile, color) {
  const lines = profile.map(([d, y]) => offset(ring, d).map(([x, z]) => [x, y, z]));
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      quad4(out, slot, lines[j][i], lines[j][k], lines[j + 1][k], lines[j + 1][i], color);
    }
}
/** The same along an open line from left to right as seen from in front. */
function run(out, slot, line, profile, color) {
  const at = ([d, y]) =>
    line.map((p, i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[Math.min(line.length - 1, i + 1)];
      const n = (q, r) => {
        const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
        return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : undefined;
      };
      const m = n(a, p) ?? n(p, b);
      const k = n(p, b) ?? m;
      const s = 1 + m[0] * k[0] + m[1] * k[1];
      return [p[0] + ((m[0] + k[0]) * d) / s, y, p[1] + ((m[1] + k[1]) * d) / s];
    });
  const lines = profile.map(at);
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i + 1 < line.length; i++)
      quad4(out, slot, lines[j][i], lines[j][i + 1], lines[j + 1][i + 1], lines[j + 1][i], color);
}
const walls = (out, slot, ring, y0, y1, color) =>
  sweep(
    out,
    slot,
    ring,
    [
      [0, y0],
      [0, y1],
    ],
    color,
  );
/** Flat roof or floor inside an outline of any shape. */
function deck(out, slot, ring, y, color) {
  const ix = earcut(ring.flat(), []);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => ring[ix[i + j]]),
      -1,
    );
    tri(out, slot, ...t.map(([x, z]) => [x, y, z]), color);
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

const area = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
const turned = (r, sign) => (Math.sign(area(r)) === sign ? r : r.slice().reverse());

/** Flat figure on a wall frame, d in front of it, with holes; outlines are [along, height]. */
function sheet(out, slot, F, d, outline, color, holes = []) {
  const rings = [turned(outline, 1), ...holes.map((h) => turned(h, -1))];
  const flat = rings.flat();
  const starts = [];
  let at = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(at);
    at += h.length;
  }
  const ix = earcut(flat.flat(), starts);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => flat[ix[i + j]]),
      1,
    );
    tri(out, slot, ...t.map(([u, y]) => F.P(u, y, d)), color);
  }
}
/** The same figure with thickness: front, outer edge and the reveals of its holes. */
function slab(out, slot, F, d0, d1, outline, color, holes = [], { back = false } = {}) {
  sheet(out, slot, F, d1, outline, color, holes);
  for (const r of [turned(outline, 1), ...holes.map((h) => turned(h, -1))])
    for (let i = 0; i < r.length; i++) {
      const [a, b] = [r[i], r[(i + 1) % r.length]];
      quad4(
        out,
        slot,
        F.P(a[0], a[1], d0),
        F.P(b[0], b[1], d0),
        F.P(b[0], b[1], d1),
        F.P(a[0], a[1], d1),
        color,
      );
    }
  if (back) {
    const B = facade(
      [F.P(0, 0, d0)[0], F.P(0, 0, d0)[2]],
      F.along.map((v) => -v),
    );
    const flip = (r) => r.map(([u, y]) => [-u, y]);
    sheet(out, slot, B, 0, flip(outline), color, holes.map(flip));
  }
}
const box4 = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
/** Opening outline: flat, round or cusped head; closed at the sill. */
function gap(u, y0, w, h, head, n) {
  const half = w / 2;
  if (head === 'flat') return box4(u - half, u + half, y0, y0 + h);
  const rise = head === 'round' ? half : half * 1.12;
  const spring = y0 + h - rise;
  let arch = roundArch(half, n).map(([a, b]) => [a, (b * rise) / half]);
  if (head === 'cusped') {
    const lobes = 9;
    arch = [];
    for (let i = 0; i < lobes; i++)
      for (let k = 0; k < n; k++) {
        const t = Math.PI - ((i + k / n) / lobes) * Math.PI;
        const swell = 0.9 + 0.1 * Math.sin((k / n) * Math.PI);
        const peak = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - Math.PI / 2) / 0.35);
        arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t) * peak]);
      }
    arch.push([half * 0.9, 0]);
  }
  const heads = arch.map(([a, b]) => [u + a, spring + b]);
  return [
    [u + half * (head === 'cusped' ? 0.9 : 1), y0],
    ...heads.reverse(),
    [heads.at(-1)[0], y0],
  ];
}

/** Points of a wall frame as plan positions, for moldings that run round a projection. */
const line = (F, points) => points.map(([u, d]) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]]);
/** Path round the front and the two short sides of a projecting block. */
const box = (F, u0, u1, d0, d1) =>
  line(F, [
    [u0, d0],
    [u0, d1],
    [u1, d1],
    [u1, d0],
  ]);

/** Arch outline with small lobes and a pointed crown, closed at the sill. */
function lobed(u, y0, w, spring, apex, detail, lobes = 9) {
  const half = w / 2;
  if (detail === 0) return box4(u - half, u + half, y0, (spring + apex) / 2 + 0.15);
  const rise = apex - spring;
  const arch = [];
  const n = detail === 3 ? 4 : 1;
  const m = detail === 1 ? 5 : lobes;
  for (let i = 0; i < m; i++)
    for (let k = 0; k < n; k++) {
      const t = Math.PI - ((i + k / n) / m) * Math.PI;
      const swell = n === 1 ? 1 : 0.88 + 0.12 * Math.sin((k / n) * Math.PI);
      arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t)]);
    }
  arch.push([half * (n === 1 ? 1 : 0.88), 0]);
  const e = arch[arch.length - 1][0];
  return [[u + e, y0], ...arch.reverse().map(([a, b]) => [u + a, spring + b]), [u - e, y0]];
}

/** Frame round a door: open at the foot, so that no sill crosses the way. */
function portal(out, slot, F, d0, d1, u0, u1, y0, y1, hole, color, options) {
  const h = turned(hole, -1);
  const k = h.reduce(
    (best, p, i) =>
      p[1] < h[best][1] - 1e-6 || (Math.abs(p[1] - h[best][1]) < 1e-6 && p[0] < h[best][0])
        ? i
        : best,
    0,
  );
  const inner = [...h.slice(k), ...h.slice(0, k)].map(([u, y], i, all) =>
    i === 0 || i === all.length - 1 ? [u, y0] : [u, y],
  );
  slab(
    out,
    slot,
    F,
    d0,
    d1,
    [[u0, y0], ...inner, [u1, y0], [u1, y1], [u0, y1]],
    color,
    [],
    options,
  );
}

const flat = (u0, u1, d0, d1, y, F) => [
  F.P(u0, y, d1),
  F.P(u1, y, d1),
  F.P(u1, y, d0),
  F.P(u0, y, d0),
];
const floor = (out, slot, F, u0, u1, d0, d1, y, color) =>
  quad4(out, slot, ...flat(u0, u1, d0, d1, y, F), color);
const soffit = (out, slot, F, u0, u1, d0, d1, y, color) =>
  quad4(out, slot, ...flat(u0, u1, d0, d1, y, F).reverse(), color);
const face = (out, slot, F, d, u0, u1, y0, y1, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Wall frame at a distance from the middle that looks at an angle from +Z toward +X. */
const look = (a, d) => facade([Math.sin(a) * d, Math.cos(a) * d], [Math.cos(a), -Math.sin(a)]);
const rows = (list) => list.map(([r, y]) => [y, r, r]);
const FRONTS = facade([0, FRONT], [1, 0]);
const SOUTHS = facade([SOUTH, 0], [0, -1]);
const NORTHS = facade([NORTH, 0], [0, 1]);
const REARS = facade([0, REAR], [-1, 0]);

/** Pointed arch from the left springing over the crown to the right one. */
function arch(u, half, spring, apex, n) {
  const side = [];
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * (Math.PI / 2);
    side.push([half * Math.cos(t) ** 0.85, (apex - spring) * Math.sin(t) ** 1.1]);
  }
  side[n][0] = 0;
  return [
    ...side.map(([a, b]) => [u - a, spring + b]),
    ...side
      .slice(0, n)
      .reverse()
      .map(([a, b]) => [u + a, spring + b]),
  ];
}
/** Opening below such an arch, closed at the sill. */
const under = (u, half, sill, spring, apex, n) => [
  [u - half, sill],
  ...arch(u, half, spring, apex, n),
  [u + half, sill],
];
/** Arch with small lobes, for the doors. */
function lobes(u, half, spring, apex, detail) {
  if (detail < 2) return arch(u, half, spring, apex, 2);
  const m = 7;
  const n = detail === 3 ? 3 : 1;
  const list = [];
  for (let i = 0; i < m * n; i++) {
    const t = Math.PI - (i / (m * n)) * Math.PI;
    const s = n === 1 ? 1 : 0.9 + 0.1 * Math.sin(((i % n) / n) * Math.PI);
    list.push([u + half * s * Math.cos(t), spring + (apex - spring) * s * Math.sin(t)]);
  }
  const e = n === 1 ? half : half * 0.9;
  list[0] = [u - e, spring];
  return [...list, [u + e, spring]];
}
/** Reveals of an opening: all edges but the sill, from d1 back to d0. */
function reveal(out, slot, F, d0, d1, path, color) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    quad4(
      out,
      slot,
      F.P(a[0], a[1], d0),
      F.P(b[0], b[1], d0),
      F.P(b[0], b[1], d1),
      F.P(a[0], a[1], d1),
      color,
    );
  }
}
/** Flat star of eight points. */
function star(out, F, d, u, y, r, color, slot = 'tile') {
  const p = Array.from({ length: 16 }, (_, k) => {
    const a = (k / 16) * Math.PI * 2;
    const q = k % 2 ? r * 0.62 : r;
    return F.P(u + q * Math.sin(a), y + q * Math.cos(a), d);
  });
  for (let k = 0; k < 16; k += 2) tri(out, slot, p[k], p[(k + 15) % 16], p[(k + 1) % 16], color);
  for (let k = 3; k < 15; k += 2) tri(out, slot, p[1], p[(k + 2) % 16], p[k], color);
}
const lozenge = (out, slot, F, d, u, y, a, b, color) =>
  quad4(out, slot, F.P(u, y - b, d), F.P(u + a, y, d), F.P(u, y + b, d), F.P(u - a, y, d), color);

/** Band of square star tiles, upright or level. */
function starBand(out, F, d, u0, u1, y0, y1, detail) {
  const mean = detail < 2 ? C.band : C.navy;
  fbox(out, 'tile', F, u0, u1, y0, y1, d - 0.08, d, mean, { bottom: true });
  if (detail < 2) return;
  const level = u1 - u0 > y1 - y0;
  const [w, l] = level ? [y1 - y0, u1 - u0] : [u1 - u0, y1 - y0];
  const n = Math.max(1, Math.round(l / (w * (detail === 3 ? 1.02 : 2.1))));
  for (let i = 0; i < n; i++) {
    const at = ((i + 0.5) / n) * l;
    const [u, y] = level ? [u0 + at, (y0 + y1) / 2] : [(u0 + u1) / 2, y0 + at];
    if (detail === 3) {
      star(out, F, d + 0.03, u, y, w * 0.4, i % 2 ? C.pale : C.turquoise);
    } else
      lozenge(
        out,
        'tile',
        F,
        d + 0.03,
        u,
        y,
        w * (level ? 0.8 : 0.42),
        w * (level ? 0.42 : 0.8),
        C.pale,
      );
  }
}
/** Tiled parapet: a row of dark leaves on a pale ground. */
function leaves(out, F, d, u0, u1, y0, y1, pitch, detail) {
  face(out, 'tile', F, d, u0, u1, y0, y1, detail < 2 ? C.merlon : C.pale);
  if (detail < 2) return;
  const n = Math.round((u1 - u0) / (pitch * (detail === 3 ? 1 : 2)));
  const w = (u1 - u0) / n;
  const h = y1 - y0;
  const e = d + 0.03;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w;
    if (detail === 2) {
      lozenge(out, 'tile', F, e, u, y0 + h * 0.5, w * 0.36, h * 0.44, C.navy);
      continue;
    }
    const p = [
      [-0.3, 0.06],
      [0.3, 0.06],
      [0.2, 0.3],
      [0.46, 0.58],
      [0.2, 0.84],
      [0, 0.97],
      [-0.2, 0.84],
      [-0.46, 0.58],
      [-0.2, 0.3],
    ].map(([a, b]) => F.P(u + a * w, y0 + b * h, e));
    for (const [i0, i1, i2] of [
      [0, 1, 2],
      [0, 2, 8],
      [8, 2, 3],
      [8, 3, 7],
      [7, 3, 4],
      [7, 4, 6],
      [6, 4, 5],
    ])
      tri(out, 'tile', p[i0], p[i1], p[i2], C.navy);
    if (i) lozenge(out, 'tile', F, e, u - w / 2, y0 + h * 0.84, w * 0.2, h * 0.13, C.turquoise);
  }
}
/** Tile field over an arch, inside a frame. */
function spandrel(out, F, d, u, half, spring, apex, u0, u1, y1, detail) {
  const a = arch(u, half, spring, apex, detail === 3 ? 6 : 3);
  sheet(out, 'tile', F, d, [[u0, spring], ...a, [u1, spring], [u1, y1], [u0, y1]], C.blue);
  if (detail < 3) return;
  const r = Math.min(half * 0.2, (y1 - spring) * 0.17);
  for (const s of [-1, 1]) {
    star(out, F, d + 0.03, u + s * (u1 - u - r * 1.25), y1 - r * 1.35, r, C.pale);
    star(out, F, d + 0.03, u + s * (u1 - u) * 0.5, y1 - r * 0.8, r * 0.55, C.navy);
  }
}
/** Brick ring round an arch, standing before the wall behind it. */
function archRing(out, slot, F, d0, d1, u, half, sill, spring, apex, w, color, n) {
  const inner = under(u, half, sill, spring, apex, n);
  const outer = under(u, half + w, sill, spring, apex + w * 1.1, n);
  slab(out, slot, F, d0, d1, [...outer, ...inner.slice().reverse()], color);
}
/** Blind arched panel in a wall opening of the size u0..u1, y0..y1. */
function blind(out, F, u0, u1, y0, y1, detail) {
  const u = (u0 + u1) / 2;
  const half = (u1 - u0) / 2;
  const w = half * 0.2;
  const apex = y1 - half * 0.2;
  const spring = apex - half * 0.95;
  face(out, 'brick', F, -0.14, u0, u1, y0, y1, C.recess);
  spandrel(out, F, -0.04, u, half - w * 0.4, spring, apex, u0, u1, y1, detail);
  archRing(
    out,
    'brick',
    F,
    -0.14,
    -0.0,
    u,
    half - w * 1.6,
    y0,
    spring,
    apex - w * 1.2,
    w,
    C.ring,
    detail === 3 ? 6 : 3,
  );
  if (detail === 3 && half > 0.6)
    for (const y of [y0 + (spring - y0) * 0.45, spring + 0.1]) medallion(out, F, -0.11, u, y, 0.24);
}
/** Pale star drawn in the brick joints. */
function medallion(out, F, d, u, y, r) {
  star(out, F, d, u, y, r, C.joint, 'plaster');
  star(out, F, d + 0.03, u, y, r * 0.8, C.recess, 'brick');
}

/** Doors of the front: middle, half width, springing and crown. */
const DOORS = [
  { u: -7.52, half: 0.93, spring: 3.62, apex: 4.42, frame: [-8.62, -6.42, 4.76] },
  { u: -2.85, half: 0.82, spring: 3.3, apex: 4.02, frame: [-3.85, -1.92, 4.2] },
  { u: -0.14, half: 1.08, spring: 3.3, apex: 4.02, frame: [-1.6, 1.32, 4.2] },
  { u: 2.68, half: 0.74, spring: 3.2, apex: 3.85, frame: [1.62, 3.55, 4.2] },
  { u: 8.5, half: 0.96, spring: 3.62, apex: 4.4, frame: [7.36, 9.64, 4.76] },
];
const PANELS = [
  [-5.88, -4.25, 2.25, 4.8],
  [4.1, 5.7, 2.25, 4.78],
  [6.28, 7.12, 3.62, 4.74],
  [6.28, 7.12, 2.3, 3.38],
  [9.84, 10.62, 3.62, 4.74],
  [9.84, 10.62, 2.3, 3.38],
];

function front(out, detail) {
  const F = FRONTS;
  if (detail === 0) {
    face(out, 'brick', F, 0, NORTH, SOUTH, FOOT, CORNICE, C.front);
    for (const q of DOORS)
      face(
        out,
        'opening',
        F,
        0.05,
        q.u - q.half,
        q.u + q.half,
        FLOOR,
        (q.spring + q.apex) / 2 + 0.1,
        C.shade,
      );
    face(out, 'tile', F, 0, NORTH, SOUTH, CORNICE, PARAPET, C.merlon);
    return;
  }
  const holes = [
    ...DOORS.map(({ frame: [a, b, y] }) => box4(a, b, FLOOR + 0.02, y)),
    ...PANELS.map((p) => box4(...p)),
  ];
  if (detail === 1)
    sheet(
      out,
      'brick',
      F,
      0,
      box4(NORTH, SOUTH, FOOT, 5.55),
      C.brick,
      DOORS.map(({ u, half, spring, apex }) => under(u, half, FLOOR + 0.02, spring, apex, 2)),
    );
  else slab(out, 'brick', F, -0.14, 0, box4(NORTH, SOUTH, FOOT, 5.55), C.brick, holes);
  for (const {
    u,
    half,
    spring,
    apex,
    frame: [a, b, y],
  } of DOORS) {
    const path = [[u - half, FLOOR], ...lobes(u, half, spring, apex, detail), [u + half, FLOOR]];
    if (detail === 1) {
      face(out, 'opening', F, -0.5, u - half, u + half, FLOOR, apex, C.shade);
      continue;
    }
    const low = [[a, FLOOR], ...path, [b, FLOOR], [b, y], [a, y]];
    sheet(out, 'brick', F, -0.06, low, C.ring);
    reveal(out, 'plaster', F, -0.75, -0.06, path, C.cream);
    face(out, 'opening', F, -0.75, u - half, u + half, FLOOR, apex, C.shade);
    if (y - apex > 0.25)
      spandrel(
        out,
        F,
        -0.03,
        u,
        half + 0.12,
        spring + 0.15,
        apex + 0.14,
        a + 0.05,
        b - 0.05,
        y - 0.05,
        detail,
      );
    if (detail === 3) {
      const w = half * 0.42;
      for (const s of [-1, 1])
        fbox(
          out,
          'opening',
          F,
          u + s * half - (s > 0 ? w : 0),
          u + s * half + (s > 0 ? 0 : w),
          FLOOR,
          spring,
          -0.7,
          -0.62,
          C.door,
        );
    }
  }
  if (detail === 1) {
    for (const [a, b, y0, y1] of PANELS.filter((p) => p[1] - p[0] > 1))
      face(out, 'brick', F, 0.05, a, b, y0, y1, C.recess);
  } else for (const p of PANELS) blind(out, F, ...p, detail);
  const bands = [
    [3.65, 10.98, 4.98, 5.2],
    [3.65, 3.87, 2.25, 4.98],
    [5.88, 6.1, 2.25, 4.98],
    [10.76, 10.98, 2.25, 4.98],
    [-8.98, -3.95, 4.98, 5.2],
    [-8.98, -8.76, 2.25, 4.98],
    [-6.28, -6.06, 2.25, 4.98],
    [-4.17, -3.95, 2.25, 4.98],
    [-1.87, -1.65, 1.95, 4.2],
    [1.37, 1.59, 1.95, 4.2],
  ];
  for (const b of bands) starBand(out, F, 0.05, ...b, detail);
  if (detail === 3)
    for (const u of [11.34, -9.32])
      for (const y of [4.2, 3.05]) medallion(out, F, 0.03, u, y, 0.22);
  // Tile strip, brown roll and tiled parapet
  face(out, 'tile', F, 0, NORTH, SOUTH, 5.55, CORNICE, C.turquoise);
  if (detail === 3)
    for (let i = 0; i < 62; i++)
      lozenge(
        out,
        'tile',
        F,
        0.03,
        NORTH + 0.18 + i * 0.342,
        5.64,
        0.13,
        0.06,
        i % 2 ? C.navy : C.pale,
      );
  crown(out, F, NORTH, SOUTH, CORNICE, PARAPET, 0.34, detail);
}
/** Projecting roll with a tiled parapet above it; the ends are closed. */
function crown(out, F, u0, u1, y0, y1, pitch, detail) {
  const line = [
    [u0, 0],
    [u1, 0],
  ].map(([u, d]) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]]);
  if (detail === 1)
    run(
      out,
      'tile',
      line,
      [
        [0, y0],
        [0.14, y0 + 0.1],
        [0.02, y0 + 0.16],
      ],
      C.ledge,
    );
  else
    run(
      out,
      'tile',
      line,
      [
        [0, y0],
        [0.08, y0 + 0.02],
        [0.17, y0 + 0.08],
        [0.15, y0 + 0.14],
        [0.02, y0 + 0.17],
      ],
      C.ledge,
    );
  leaves(out, F, 0.02, u0, u1, y0 + 0.17, y1, pitch, detail);
  floor(out, 'tile', F, u0, u1, -0.22, 0.02, y1, C.pale);
  quad4(
    out,
    'plaster',
    F.P(u1, ROOF, -0.22),
    F.P(u0, ROOF, -0.22),
    F.P(u0, y1, -0.22),
    F.P(u1, y1, -0.22),
    C.cream,
  );
  for (const [u, s] of [
    [u0, -1],
    [u1, 1],
  ]) {
    const q = [
      F.P(u, y0 + 0.17, -0.22),
      F.P(u, y0 + 0.17, 0.02),
      F.P(u, y1, 0.02),
      F.P(u, y1, -0.22),
    ];
    quad4(out, 'tile', ...(s < 0 ? q : q.reverse()), C.merlon);
  }
}
/** Blue tiled pillar with a crown and a small dome on the front parapet. */
function pillar(out, x, top, detail) {
  const at = [x, FRONT - 0.12];
  const y0 = PARAPET;
  if (detail < 2) {
    lathe(
      out,
      'tile',
      at,
      rows([
        [0.2, y0],
        [0.17, top - 0.36],
        [0.24, top - 0.24],
        [0, top],
      ]),
      detail ? 6 : 4,
      C.band,
      { rotation: EIGHTH, capTop: false },
    );
    return;
  }
  const n = 8;
  fbox(out, 'tile', FRONTS, x - 0.3, x + 0.3, y0 - 0.02, y0 + 0.12, -0.36, 0.0, C.navy);
  lathe(
    out,
    'tile',
    at,
    rows([
      [0.21, y0 + 0.12],
      [0.17, top - 0.42],
      [0.25, top - 0.39],
      [0.25, top - 0.35],
    ]),
    n,
    C.turquoise,
    { rotation: EIGHTH, capTop: false },
  );
  lathe(
    out,
    'tile',
    at,
    rows([
      [0.25, top - 0.35],
      [0.2, top - 0.31],
      [0.24, top - 0.18],
      [0.13, top - 0.06],
      [0, top],
    ]),
    n,
    C.pale,
    { rotation: EIGHTH, capTop: false },
  );
  lathe(
    out,
    'tile',
    at,
    rows([
      [0.028, top - 0.03],
      [0.05, top + 0.08],
      [0, top + 0.24],
    ]),
    5,
    C.turquoise,
    { capTop: false },
  );
  if (detail < 3) return;
  for (let k = 0; k < 8; k++) {
    const F = facade(
      [at[0] + Math.sin(k * 2 * EIGHTH) * 0.178, at[1] + Math.cos(k * 2 * EIGHTH) * 0.178],
      [Math.cos(k * 2 * EIGHTH), -Math.sin(k * 2 * EIGHTH)],
    );
    for (let y = y0 + 0.32; y < top - 0.5; y += 0.24)
      lozenge(
        out,
        'tile',
        F,
        0.03 + 0.02 * (1 - (y - y0) / (top - y0)),
        0,
        y,
        0.05,
        0.09,
        (Math.round(y / 0.24) + k) % 2 ? C.navy : C.pale,
      );
  }
}

/** Hipped canopy over the three middle doors. */
function canopy(out, detail) {
  const F = FRONTS;
  const [w, d, y0, y1, y2] = [3.77, 1.1, 4.22, 4.62, 5.3];
  const P = (u, y, e) => F.P(u, y, e);
  quad4(out, 'plaster', P(-w, y1, d), P(w, y1, d), P(3.05, y2, 0.02), P(-3.2, y2, 0.02), C.canopy);
  tri(out, 'plaster', P(w, y1, d), P(w, y1, 0.02), P(3.05, y2, 0.02), C.canopy);
  tri(out, 'plaster', P(-w, y1, 0.02), P(-w, y1, d), P(-3.2, y2, 0.02), C.canopy);
  face(out, 'tile', F, d, -w, w, y0, y1, C.valance);
  quad4(out, 'tile', P(w, y0, d), P(w, y0, 0.02), P(w, y1, 0.02), P(w, y1, d), C.valance);
  quad4(out, 'tile', P(-w, y0, 0.02), P(-w, y0, d), P(-w, y1, d), P(-w, y1, 0.02), C.valance);
  quad4(
    out,
    'tile',
    P(-w, y0 + 0.12, 0.02),
    P(w, y0 + 0.12, 0.02),
    P(w, y0 + 0.12, d),
    P(-w, y0 + 0.12, d),
    C.shade,
  );
  if (detail < 2) return;
  const n = detail === 3 ? 50 : 18;
  for (let i = 0; i < n; i++) {
    const u = -w + ((i + 0.5) / n) * 2 * w;
    lozenge(out, 'tile', F, d + 0.03, u, y0 + 0.06, (w / n) * 0.8, 0.06, C.cream);
  }
  for (const s of [-1, 1])
    lathe(
      out,
      'tile',
      [s * w, FRONT + d],
      rows([
        [0.05, y1 - 0.02],
        [0.08, y1 + 0.1],
        [0, y1 + 0.32],
      ]),
      5,
      C.valance,
      { capTop: false },
    );
}

/** Cream walls of the lower block with their coping, and the roof. */
function block(out, detail) {
  const ring = [
    [NORTH, REAR],
    [NORTH, FRONT],
    [SOUTH, FRONT],
    [SOUTH, STEP_Z],
    [SOUTH2, STEP_Z],
    [SOUTH2, REAR],
  ];
  const side = [
    [SOUTH, FRONT],
    [SOUTH, STEP_Z],
    [SOUTH2, STEP_Z],
    [SOUTH2, REAR],
    [NORTH, REAR],
    [NORTH, FRONT],
  ];
  if (detail === 0) {
    run(
      out,
      'plaster',
      side,
      [
        [0, FOOT],
        [0, 6.22],
      ],
      C.plain,
    );
    deck(out, 'roof', ring, 6.0, C.roof);
    return;
  }
  const S2 = facade([SOUTH2, 0], [0, -1]);
  const F1 = [
    [-5.6, -4.15, 2.75, 4.72],
    [-3.35, -1.9, 2.75, 4.72],
    [-0.5, 0.85, 2.75, 4.72],
  ];
  const south = [
    ...F1.map((b) => box4(...b)),
    box4(-8.15, -7.4, 3.25, 3.75),
    box4(-8.72, -8.5, 2.6, 5.35),
  ];
  const plainN = [
    [-5, -3.55],
    [-0.7, 0.75],
    [3.6, 5.05],
  ].map(([a, b]) => [a, b, 2.75, 4.72]);
  const plainB = [
    [-8, -6.55],
    [-0.7, 0.75],
    [6.5, 7.95],
  ].map(([a, b]) => [a, b, 2.75, 4.72]);
  const wall = (F, u0, u1, windows, extra = []) => {
    const cuts = detail === 1 ? [] : [...windows.map((b) => box4(...b)), ...extra];
    sheet(out, 'plaster', F, 0, box4(u0, u1, FOOT, 5.73), C.plain, cuts);
    for (const [a, b, y0, y1] of windows) {
      const u = (a + b) / 2;
      if (detail === 1) {
        face(out, 'opening', F, 0.04, u - 0.5, u + 0.5, y0, 4.3, C.door);
        continue;
      }
      reveal(
        out,
        'plaster',
        F,
        -0.3,
        0,
        [
          [a, y0],
          [a, y1],
          [b, y1],
          [b, y0],
          [a, y0],
        ],
        C.cream,
      );
      const hole = under(u, 0.52, y0 + 0.05, 3.85, 4.42, detail === 3 ? 5 : 2);
      sheet(out, 'plaster', F, -0.3, box4(a, b, y0, y1), C.cream, [hole]);
      reveal(out, 'plaster', F, -0.42, -0.3, [...hole, hole[0]], C.cream);
      face(out, 'opening', F, -0.42, u - 0.52, u + 0.52, y0 + 0.05, 4.42, C.door);
      fbox(out, 'plaster', F, a - 0.02, b + 0.02, y1 + 0.02, y1 + 0.08, 0, 0.14, C.ledge, {
        bottom: true,
      });
    }
  };
  wall(SOUTHS, -FRONT, -STEP_Z, F1, south.slice(3));
  wall(S2, -STEP_Z, -REAR, []);
  wall(facade([0, STEP_Z], [1, 0]), SOUTH, SOUTH2, []);
  wall(NORTHS, REAR, FRONT, plainN);
  wall(REARS, -SOUTH2, -NORTH, plainB);
  if (detail >= 2) {
    // Green grille, tall slit and small vents of the south side
    reveal(
      out,
      'plaster',
      SOUTHS,
      -0.2,
      0,
      [
        [-8.15, 3.25],
        [-8.15, 3.75],
        [-7.4, 3.75],
        [-7.4, 3.25],
        [-8.15, 3.25],
      ],
      C.cream,
    );
    face(out, 'opening', SOUTHS, -0.2, -8.15, -7.4, 3.25, 3.75, C.valance);
    reveal(
      out,
      'plaster',
      SOUTHS,
      -0.16,
      0,
      [
        [-8.72, 2.6],
        [-8.72, 5.35],
        [-8.5, 5.35],
        [-8.5, 2.6],
        [-8.72, 2.6],
      ],
      C.ledge,
    );
    face(out, 'plaster', SOUTHS, -0.16, -8.72, -8.5, 2.6, 5.35, C.ledge);
    for (const u of [-7.7, -4.8, -2.5, 0.2])
      face(out, 'opening', SOUTHS, 0.03, u - 0.08, u + 0.08, 5.03, 5.27, C.shade);
    for (const u of [3.4, 5.6, 7.6])
      face(out, 'opening', S2, 0.03, u - 0.09, u + 0.09, 5.2, 5.4, C.shade);
    fbox(out, 'plaster', S2, 6.15, 6.5, 4.7, 5.73, 0, 0.12, C.plain, { bottom: true });
    if (detail === 3)
      for (let i = 1; i < 6; i++)
        fbox(
          out,
          'opening',
          SOUTHS,
          -8.15 + i * 0.125 - 0.012,
          -8.15 + i * 0.125 + 0.012,
          3.25,
          3.75,
          -0.2,
          -0.15,
          C.pale,
        );
  }
  run(
    out,
    'plaster',
    side,
    detail === 1
      ? [
          [0, 5.73],
          [0.08, 5.78],
          [0, 5.83],
          [0, 6.25],
          [-0.22, 6.25],
          [-0.22, ROOF],
        ]
      : [
          [0, 5.73],
          [0.09, 5.74],
          [0.09, 5.8],
          [0, 5.83],
          [0, 6.25],
          [-0.22, 6.25],
          [-0.22, ROOF],
        ],
    C.plain,
  );
  deck(out, 'roof', ring, ROOF, C.roof);
}

/** Second stage: cream square with a framed window on each side, a tile strip and a tiled parapet. */
function stage(out, detail) {
  for (let k = 0; k < 4; k++) {
    const F = look((k * Math.PI) / 2, HALF);
    if (detail === 0) {
      face(out, 'plaster', F, 0, -HALF, HALF, ROOF, 8.5, C.cream);
      face(out, 'tile', F, 0, -HALF, HALF, 8.5, PARAPET2, C.merlon);
      face(out, 'tile', F, 0.05, -1.3, 1.25, 6.3, 8.4, C.band);
      face(out, 'opening', F, 0.09, -0.6, 0.6, 6.3, 7.5, C.latticeShade);
      continue;
    }
    const w = under(0, 0.72, 6.32, 6.95, 7.72, detail === 3 ? 6 : 2);
    sheet(out, 'plaster', F, 0, box4(-HALF, HALF, ROOF, 8.55), C.cream, [w]);
    reveal(out, 'plaster', F, -0.3, 0, [...w, w[0]], C.white);
    face(
      out,
      'opening',
      F,
      -0.3,
      -0.72,
      0.72,
      6.32,
      7.72,
      detail === 3 ? C.latticeShade : C.lattice,
    );
    if (detail === 3) lattice(out, F, -0.26, 0, 0.72, 6.32, 6.95, 7.72);
    starBand(out, F, 0.05, -1.3, -1.08, 6.3, 8.2, detail);
    starBand(out, F, 0.05, 1.08, 1.3, 6.3, 8.2, detail);
    starBand(out, F, 0.05, -1.3, 1.3, 8.2, 8.42, detail);
    if (detail >= 2) spandrel(out, F, 0.03, 0, 0.8, 6.95, 7.85, -0.98, 0.98, 8.0, detail);
    face(out, 'tile', F, 0, -HALF, HALF, 8.55, 8.78, C.band);
    if (detail === 3) {
      const n = 44;
      for (let i = 0; i < n; i++)
        lozenge(
          out,
          'tile',
          F,
          0.03,
          -HALF + ((i + 0.5) / n) * 2 * HALF,
          8.665,
          0.1,
          0.075,
          i % 2 ? C.navy : C.pale,
        );
    }
    leaves(out, F, 0.02, -HALF - 0.02, HALF + 0.02, 8.97, PARAPET2, 0.334, detail);
  }
  if (detail === 0) {
    deck(out, 'roof', rect(-HALF, HALF, -HALF, HALF), ROOF2 + 0.2, C.roof);
    return;
  }
  const ring = turned(rect(-HALF, HALF, -HALF, HALF), -1);
  sweep(
    out,
    'tile',
    ring,
    detail === 1
      ? [
          [0, 8.78],
          [0.14, 8.89],
          [0.02, 8.97],
        ]
      : [
          [0, 8.78],
          [0.07, 8.8],
          [0.16, 8.87],
          [0.15, 8.93],
          [0.02, 8.97],
        ],
    C.ledge,
  );
  sweep(
    out,
    'tile',
    ring,
    [
      [0.02, PARAPET2],
      [-0.2, PARAPET2],
      [-0.2, ROOF2],
    ],
    C.pale,
  );
  deck(out, 'roof', rect(-HALF, HALF, -HALF, HALF), ROOF2, C.roof);
}
/** Turquoise lattice of a window: three sets of thin bars in an arched field. */
function lattice(out, F, d, u, half, sill, spring, apex) {
  const top = (x) =>
    spring + (apex - spring) * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / half) ** 1.7));
  const bar = (a, b, w) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
    quad4(
      out,
      'opening',
      F.P(a[0] - n[0], a[1] - n[1], d),
      F.P(b[0] - n[0], b[1] - n[1], d),
      F.P(b[0] + n[0], b[1] + n[1], d),
      F.P(a[0] + n[0], a[1] + n[1], d),
      C.lattice,
    );
  };
  const p = half / 2.5;
  for (let i = -2; i <= 2; i++) bar([u + i * p, sill], [u + i * p, top(i * p) - 0.03], 0.022);
  for (const s of [1, -1])
    for (let k = -4; k < 12; k++) {
      // Lines at thirty degrees, cut where they leave the field
      const y0 = sill + k * p * 1.155;
      let [a, b] = [];
      for (let j = 0; j <= 24; j++) {
        const x = -half + (j / 24) * 2 * half;
        const y = y0 + s * x * 0.577;
        if (y < sill || y > top(x) - 0.02) continue;
        a ??= [u + x, y];
        b = [u + x, y];
      }
      if (a && b[0] - a[0] > 0.12) bar(a, b, 0.02);
    }
}

/** Minaret on a corner of the second stage. */
function minaret(out, x, z, detail) {
  const at = [x, z];
  const o = { rotation: EIGHTH, capTop: false };
  const y = PARAPET2;
  if (detail < 2) {
    const n = detail ? 8 : 5;
    lathe(
      out,
      'plaster',
      at,
      rows([
        [0.4, ROOF2],
        [0.36, 10.35],
        [0.62, 10.85],
        [0.36, 10.95],
      ]),
      n,
      C.shaft,
      o,
    );
    lathe(
      out,
      'plaster',
      at,
      rows(
        detail
          ? [
              [0.36, 10.95],
              [0.36, 11.7],
              [0.5, 11.85],
              [0.46, 12.3],
              [0, 12.78],
            ]
          : [
              [0.36, 10.95],
              [0.46, 12.2],
              [0, 12.9],
            ],
      ),
      n,
      C.white,
      o,
    );
    return;
  }
  lathe(
    out,
    'plaster',
    at,
    rows([
      [0.5, ROOF2],
      [0.5, y + 0.02],
      [0.4, y + 0.12],
      [0.38, 10.28],
    ]),
    8,
    C.white,
    o,
  );
  lathe(
    out,
    'plaster',
    at,
    rows([
      [0.38, 10.28],
      [0.44, 10.34],
      [0.5, 10.5],
      [0.62, 10.8],
    ]),
    8,
    C.white,
    o,
  );
  lathe(
    out,
    'tile',
    at,
    rows([
      [0.62, 10.8],
      [0.68, 10.84],
      [0.67, 10.9],
      [0.4, 10.95],
    ]),
    8,
    C.ledge,
    o,
  );
  lathe(
    out,
    'plaster',
    at,
    rows([
      [0.4, 10.95],
      [0.37, 11.02],
      [0.37, 11.68],
      [0.42, 11.72],
      [0.53, 11.78],
      [0.5, 11.86],
      [0.42, 11.92],
    ]),
    8,
    C.white,
    o,
  );
  const n = detail === 3 ? 16 : 8;
  lathe(
    out,
    'plaster',
    at,
    rows(
      detail === 3
        ? [
            [0.42, 11.92],
            [0.5, 12.06],
            [0.52, 12.24],
            [0.45, 12.46],
            [0.28, 12.64],
            [0.1, 12.72],
          ]
        : [
            [0.42, 11.92],
            [0.52, 12.2],
            [0.4, 12.52],
            [0.1, 12.72],
          ],
    ),
    n,
    C.white,
    { capTop: false },
  );
  lathe(
    out,
    'tile',
    at,
    rows([
      [0.05, 12.7],
      [0.05, 13.2],
      [0.03, 13.22],
    ]),
    5,
    C.turquoise,
    { capTop: false },
  );
  lathe(
    out,
    'plaster',
    at,
    rows([
      [0.03, 13.2],
      [0.09, 13.3],
      [0.08, 13.42],
      [0, 13.54],
    ]),
    6,
    C.white,
    { capTop: false },
  );
  for (let k = 0; k < 8; k++) {
    const a = k * 2 * EIGHTH;
    const F = facade(at, [Math.cos(a), -Math.sin(a)]);
    const q = Math.cos(EIGHTH);
    // Brick edges of the shaft, red leaves of the capital, niches of the lantern
    const s = 0.385 * Math.sin(EIGHTH);
    if (detail === 3) {
      for (const [u0, u1, y0, y1] of [
        [-s, -s + 0.055, 9.55, 10.24],
        [s - 0.055, s, 9.55, 10.24],
        [-s + 0.055, s - 0.055, 9.78, 9.86],
      ])
        face(out, 'brick', F, 0.4 * q + 0.03, u0, u1, y0, y1, C.brick);
      quad4(
        out,
        'brick',
        F.P(0, 10.4, 0.46 * q + 0.03),
        F.P(0.1, 10.6, 0.55 * q + 0.03),
        F.P(0, 10.76, 0.61 * q + 0.03),
        F.P(-0.1, 10.6, 0.55 * q + 0.03),
        C.brick,
      );
      sheet(out, 'plaster', F, 0.37 * q + 0.03, under(0, 0.085, 11.08, 11.42, 11.58, 3), C.cap);
    } else if (k % 2 === 0) {
      face(out, 'brick', F, 0.4 * q + 0.03, -0.09, 0.09, 9.6, 10.2, C.brick);
      face(out, 'plaster', F, 0.37 * q + 0.03, -0.08, 0.08, 11.08, 11.52, C.cap);
    }
  }
}

/** Octagon with eight framed windows; lattice and painted tiles take turns. */
function octagon(out, detail) {
  const ring = turned(
    Array.from({ length: 8 }, (_, k) => [
      R8 * Math.sin((2 * k + 1) * EIGHTH),
      R8 * Math.cos((2 * k + 1) * EIGHTH),
    ]),
    -1,
  );
  const y0 = detail ? ROOF2 : ROOF2 + 0.2;
  for (let k = 0; k < 8; k++) {
    const F = look(k * 2 * EIGHTH, A8);
    const open = k % 2 === 0;
    if (detail < 2) {
      face(out, 'brick', F, 0, -SIDE8, SIDE8, y0, 13.05, detail ? C.brick : C.drum);
      face(out, 'tile', F, 0, -SIDE8, SIDE8, 13.05, TOP8, C.turquoise);
      if (detail) {
        face(out, 'tile', F, 0.05, -1.4, 1.4, 9.6, 12.4, C.band);
        face(out, 'brick', F, 0.09, -1.12, 1.12, 9.6, 12.05, C.brick);
      }
      sheet(
        out,
        'opening',
        F,
        detail ? 0.13 : 0.05,
        detail ? under(0, 0.68, 9.85, 10.85, 11.55, 2) : box4(-0.68, 0.68, 9.85, 11.4),
        open ? C.latticeShade : C.pale,
      );
      continue;
    }
    const n = detail === 3 ? 6 : 3;
    const hole = under(0, 0.95, 9.6, 10.75, 11.75, n);
    sheet(out, 'brick', F, 0, box4(-SIDE8, SIDE8, ROOF2, 13.05), C.brick, [hole]);
    reveal(out, 'brick', F, -0.16, 0, [...hole, hole[0]], C.ring);
    const inner = under(0, 0.64, 9.85, 10.85, 11.5, n);
    sheet(
      out,
      'brick',
      F,
      -0.16,
      [...hole].map(([u, y]) => [u, y]),
      C.ring,
      [inner],
    );
    reveal(out, 'plaster', F, -0.32, -0.16, [...inner, inner[0]], open ? C.cream : C.turquoise);
    face(
      out,
      'opening',
      F,
      -0.32,
      -0.64,
      0.64,
      9.85,
      11.5,
      open ? (detail === 3 ? C.latticeShade : C.lattice) : C.white,
    );
    if (detail === 3 && open) lattice(out, F, -0.28, 0, 0.64, 9.85, 10.85, 11.5);
    if (!open)
      for (const [u, y, r] of [
        [0, 10.95, 0.13],
        [-0.3, 10.8, 0.1],
        [0.3, 10.8, 0.1],
        [0, 10.35, 0.12],
        [-0.32, 10.25, 0.1],
        [0.32, 10.25, 0.1],
      ].slice(0, detail === 3 ? 6 : 4)) {
        lozenge(out, 'opening', F, -0.28, u, y, r, r * 1.2, C.navy);
        if (detail === 3)
          lozenge(out, 'opening', F, -0.28, u, y - r * 2, r * 0.45, r * 0.7, C.lattice);
      }
    spandrel(out, F, 0.03, 0, 1.0, 10.95, 11.82, -1.02, 1.02, 11.98, detail);
    starBand(out, F, 0.05, -1.42, -1.17, 9.6, 12.42, detail);
    starBand(out, F, 0.05, 1.17, 1.42, 9.6, 12.42, detail);
    fbox(out, 'tile', F, -1.17, 1.17, 12.12, 12.42, 0, 0.05, C.pale, { bottom: true });
    if (detail === 3) {
      for (let i = 0; i < 9; i++)
        face(
          out,
          'tile',
          F,
          0.08,
          -0.98 + i * 0.245 - 0.075,
          -0.98 + i * 0.245 + 0.075,
          12.2,
          12.34,
          i % 2 ? C.navy : C.band,
        );
      for (let i = -2; i <= 2; i++) {
        lozenge(out, 'plaster', F, 0.03, i * 0.85, 12.74, 0.14, 0.16, C.white);
        lozenge(out, 'tile', F, 0.06, i * 0.85, 12.74, 0.07, 0.08, C.navy);
      }
      for (const s of [-1, 1])
        for (const y of [10.2, 11.2]) medallion(out, F, 0.03, s * 1.78, y, 0.2);
    }
    face(out, 'tile', F, 0, -SIDE8, SIDE8, 13.05, 13.52, C.turquoise);
    if (detail === 3) {
      for (const s of [-1, 1]) star(out, F, 0.03, s * (SIDE8 - 0.24), 13.29, 0.16, C.navy);
      for (let i = 0; i < 11; i++)
        lozenge(out, 'tile', F, 0.03, -1.5 + i * 0.3, 13.29, 0.13, 0.13, i % 2 ? C.pale : C.navy);
    } else face(out, 'tile', F, 0.03, -1.6, 1.6, 13.14, 13.42, C.band);
  }
  if (detail === 0) {
    deck(out, 'roof', ring, TOP8, C.white);
    return;
  }
  const cornice =
    detail === 1
      ? [
          [0, TOP8],
          [0.12, 13.66],
          [0, 13.74],
        ]
      : [
          [0, 13.52],
          [0.05, 13.54],
          [0.13, 13.64],
          [0.13, 13.7],
          [0, 13.74],
        ];
  if (detail === 1) sweep(out, 'tile', ring, cornice, C.turquoise);
  else {
    sweep(out, 'tile', ring, cornice.slice(0, 4), C.turquoise);
    sweep(out, 'plaster', ring, cornice.slice(3), C.white);
  }
  // Tiled parapet between the corner pillars, and the walk behind it
  const inset = offset(ring, -0.14);
  sweep(
    out,
    'plaster',
    ring,
    [
      [0, 13.74],
      [-0.14, 13.78],
    ],
    C.white,
  );
  for (let k = 0; k < 8; k++) {
    const F = look(k * 2 * EIGHTH, A8 - 0.14);
    const half = (A8 - 0.14) * Math.tan(EIGHTH);
    leaves(out, F, 0, -half, half, 13.78, 14.2, 0.33, detail);
  }
  sweep(
    out,
    'tile',
    inset,
    [
      [0, 14.2],
      [-0.14, 14.2],
      [-0.14, 13.72],
    ],
    C.pale,
  );
  deck(out, 'roof', offset(ring, -0.28), 13.72, C.roof);
}
/** Blue pillars with white domes on the corners of the octagon. */
function corners(out, detail) {
  const r = 5.35;
  for (let k = 0; k < 8; k++) {
    const a = (2 * k + 1) * EIGHTH;
    const at = [r * Math.sin(a), r * Math.cos(a)];
    if (detail < 2) {
      lathe(
        out,
        'tile',
        at,
        rows([
          [0.3, detail ? 13.72 : TOP8],
          [0.29, 14.9],
        ]),
        detail ? 6 : 4,
        C.turquoise,
        { capTop: false },
      );
      lathe(
        out,
        'plaster',
        at,
        rows(
          detail
            ? [
                [0.34, 14.9],
                [0.38, 15.2],
                [0, 15.56],
              ]
            : [
                [0.36, 14.9],
                [0, 15.6],
              ],
        ),
        detail ? 6 : 4,
        C.white,
        { capTop: false, capBottom: false },
      );
      continue;
    }
    const n = detail === 3 ? 12 : 8;
    lathe(
      out,
      'tile',
      at,
      rows([
        [0.31, 13.72],
        [0.29, 14.88],
      ]),
      8,
      C.turquoise,
      { capTop: false },
    );
    lathe(
      out,
      'plaster',
      at,
      rows([
        [0.29, 14.88],
        [0.37, 14.94],
        [0.36, 14.99],
        [0.39, 15.14],
        [0.35, 15.32],
        [0.2, 15.46],
        [0.04, 15.52],
      ]),
      n,
      C.white,
      { capTop: false },
    );
    lathe(
      out,
      'tile',
      at,
      rows([
        [0.04, 15.5],
        [0.05, 15.75],
        [0.03, 16.02],
      ]),
      5,
      C.turquoise,
      { capTop: false },
    );
    lathe(
      out,
      'plaster',
      at,
      rows([
        [0.03, 16.0],
        [0.085, 16.1],
        [0.08, 16.22],
        [0, 16.36],
      ]),
      6,
      C.white,
      { capTop: false },
    );
    if (detail < 3) continue;
    for (let j = 0; j < 8; j++) {
      const b = j * 2 * EIGHTH;
      const F = facade(
        [at[0] + 0.3 * Math.sin(b), at[1] + 0.3 * Math.cos(b)],
        [Math.cos(b), -Math.sin(b)],
      );
      if (Math.cos(b - a) < -0.5) continue;
      for (let i = 0; i < 4; i++)
        lozenge(
          out,
          'tile',
          F,
          0.03,
          0,
          13.98 + i * 0.24,
          0.07,
          0.1,
          (i + j) % 2 ? C.navy : C.pale,
        );
    }
  }
}

/** Radius of the dome at a height, from the photographs. */
const domeR = (y) => 4.67 * Math.sqrt(Math.max(0, 1 - ((y - 16.03) / 3.08) ** 2));
function dome(out, detail) {
  const O = [0, 0];
  const base = detail ? 13.72 : TOP8;
  const n = [12, 24, 40, 64][detail];
  lathe(
    out,
    'brick',
    O,
    rows([
      [4.6, base],
      [4.6, 14.95],
    ]),
    n,
    detail > 1 ? C.brick : C.drum,
    { capTop: false },
  );
  if (detail > 1) {
    lathe(
      out,
      'tile',
      O,
      rows([
        [4.6, 14.95],
        [4.68, 14.98],
        [4.68, 15.05],
        [4.6, 15.07],
      ]),
      n,
      C.black,
      { capTop: false },
    );
    lathe(
      out,
      'brick',
      O,
      rows([
        [4.6, 15.07],
        [4.56, 15.32],
      ]),
      n,
      C.ring,
      { capTop: false },
    );
    const m = 48;
    for (let i = 0; i < m; i++) {
      const F = look((i / m) * Math.PI * 2, 4.6);
      face(out, 'opening', F, 0.03, -0.15, 0.15, 14.3, 14.66, i % 2 ? C.band : C.latticeShade);
      if (detail === 3) star(out, F, 0.06, 0, 14.48, 0.12, C.pale, 'opening');
    }
  } else
    lathe(
      out,
      'brick',
      O,
      rows([
        [4.6, 14.95],
        [4.56, 15.32],
      ]),
      n,
      C.drum,
      { capTop: false },
    );
  const ys = [
    [15.32, 16.6, 18, 18.75, 19.02],
    [15.32, 16.03, 16.9, 17.7, 18.35, 18.8, 19.02],
    [15.32, 15.75, 16.2, 16.7, 17.25, 17.8, 18.3, 18.68, 18.93, 19.02],
    [15.32, 15.7, 16.1, 16.5, 16.9, 17.3, 17.68, 18.02, 18.32, 18.57, 18.77, 18.92, 19.02],
  ][detail];
  for (let j = 0; j + 1 < ys.length; j++)
    for (let i = 0; i < n; i++) {
      const p = (y, k) => {
        const a = (k / n) * Math.PI * 2;
        return [domeR(y) * Math.sin(a), y, domeR(y) * Math.cos(a)];
      };
      // Glazed tiles of uneven green
      const pick =
        detail > 1
          ? C.greens[[0, 1, 0, 2, 0, 3, 1, 0, 2, 4, 0, 1, 3][(i * 7 + j * 5 + ((i * j) % 3)) % 13]]
          : C.green;
      quad4(out, 'dome', p(ys[j], i), p(ys[j], i + 1), p(ys[j + 1], i + 1), p(ys[j + 1], i), pick);
    }
  if (detail > 1) {
    // White discs and lotus flowers round the foot of the dome
    const m = detail === 3 ? 56 : 28;
    for (let i = 0; i < m; i++) {
      const a = ((i + 0.5) / m) * Math.PI * 2;
      const w = (4.67 * Math.PI) / m;
      const on = (u, y) => {
        const b = a + u / 4.6;
        const q = domeR(y) + 0.05;
        return [q * Math.sin(b), y, q * Math.cos(b)];
      };
      if (detail === 3) {
        const e = Array.from({ length: 8 }, (_, k) =>
          on(
            w * 0.88 * Math.cos((k / 8) * Math.PI * 2 + EIGHTH),
            15.53 + 0.17 * Math.sin((k / 8) * Math.PI * 2 + EIGHTH),
          ),
        );
        for (let k = 1; k < 7; k++) tri(out, 'dome', e[0], e[k], e[k + 1], C.white);
        for (const [u0, u1, u2, y2] of [
          [-0.12, 0.12, 0, 16.14],
          [-0.2, -0.02, -0.75, 16.04],
          [0.02, 0.2, 0.75, 16.04],
        ])
          tri(out, 'dome', on(u0 * w, 15.74), on(u1 * w, 15.74), on(u2 * w, y2), C.white);
      } else {
        quad4(
          out,
          'dome',
          on(-w * 0.8, 15.53),
          on(0, 15.38),
          on(w * 0.8, 15.53),
          on(0, 15.7),
          C.white,
        );
        tri(out, 'dome', on(0, 15.76), on(w * 0.6, 16.05), on(-w * 0.6, 16.05), C.white);
      }
    }
  }
  // Collar, ribbed cone and gilt balls
  const s = [6, 8, 12, 24][detail];
  if (detail)
    lathe(
      out,
      'tile',
      O,
      rows([
        [domeR(18.88), 18.88],
        [1.62, 19.02],
        [1.58, 19.12],
        [1.02, 19.26],
      ]),
      s,
      C.collar,
      { capTop: false },
    );
  lathe(
    out,
    'plaster',
    O,
    rows([
      [detail ? 1.02 : domeR(19.02), detail ? 19.26 : 19.02],
      [0.68, 19.7],
      [0.52, 20.3],
      [0.43, 21.15],
      [0.12, 21.25],
    ]),
    s,
    C.cap,
    { capTop: false },
  );
  if (detail < 2) {
    lathe(
      out,
      'tile',
      O,
      rows([
        [0.12, 21.25],
        [0.2, 21.5],
        [0.03, 22.8],
      ]),
      4,
      C.gilt,
      { capTop: false },
    );
    if (detail)
      lathe(
        out,
        'opening',
        [0.1, -0.13],
        rows([
          [0.035, 22.75],
          [0.035, 24.6],
        ]),
        3,
        C.black,
      );
    return;
  }
  const balls = [
    [21.45, 0.2],
    [21.88, 0.18],
    [22.27, 0.15],
    [22.6, 0.12],
  ];
  const profile = [[0.12, 21.25]];
  for (const [y, r] of balls)
    profile.push([0.07, y - r * 0.9], [r, y - r * 0.3], [r, y + r * 0.3], [0.07, y + r * 0.9]);
  profile.push([0.03, 22.95]);
  lathe(out, 'tile', O, rows(profile), detail === 3 ? 10 : 6, C.gilt, { capTop: false });
  // The rod leans a little to the south and back; flag and disc
  const lean = (y) => [((y - 22.9) / 1.8) * 0.19, y, (-(y - 22.9) / 1.8) * 0.25];
  const ring3 = (y) =>
    [0, 1, 2].map((k) =>
      lean(y).map(
        (v, i) =>
          v +
          (i === 0
            ? 0.025 * Math.sin((k * Math.PI * 2) / 3)
            : i === 2
              ? 0.025 * Math.cos((k * Math.PI * 2) / 3)
              : 0),
      ),
    );
  const [lo, hi] = [ring3(22.9), ring3(24.66)];
  for (let k = 0; k < 3; k++)
    quad4(out, 'opening', lo[k], lo[(k + 1) % 3], hi[(k + 1) % 3], hi[k], C.black);
  const top = lean(24.66);
  lathe(
    out,
    'tile',
    [top[0], top[2]],
    rows([
      [0, 24.62],
      [0.2, 24.66],
      [0.16, 24.72],
      [0, 24.76],
    ]),
    8,
    C.cap,
    { capTop: false },
  );
  const f = [lean(24.25), lean(23.15), [lean(23.15)[0] - 0.55, 23.3, lean(23.15)[2] + 0.12]];
  tri(out, 'opening', ...f, C.black);
  tri(out, 'opening', f[0], f[2], f[1], C.black);
}

/** Terrace in front of the tomb, its brick wall and the stair with four domed posts. */
function terrace(out, detail) {
  const F = facade([0, TERRACE], [1, 0]);
  const [x0, x1] = [NORTH, 10.9];
  const [a, b] = STAIR;
  const back = FRONT - TERRACE;
  const top = 1.87;
  floor(out, 'paving', F, x0 + 0.34, x1 - 0.34, back, -0.36, FLOOR, C.paving);
  floor(out, 'paving', F, a, b, -0.36, 0, FLOOR, C.paving);
  // Brick wall as a run round the three open sides, with a gap at the stair
  const parts = [
    [
      [x0, back],
      [x0, 0],
      [a, 0],
    ],
    [
      [b, 0],
      [x1, 0],
      [x1, back],
    ],
  ];
  const profile =
    detail === 3
      ? [
          [0, FOOT],
          [0, 1.32],
          [0.05, 1.34],
          [0.05, 1.42],
          [0, 1.44],
          [0, 1.72],
          [0.05, 1.74],
          [0.05, top],
          [-0.4, top],
          [-0.4, 1.74],
          [-0.36, 1.72],
          [-0.36, FLOOR],
        ]
      : detail === 2
        ? [
            [0, FOOT],
            [0, 1.72],
            [0.05, 1.74],
            [0.05, top],
            [-0.4, top],
            [-0.36, FLOOR],
          ]
        : [
            [0, FOOT],
            [0, top],
            [-0.36, top],
            [-0.36, FLOOR],
          ];
  for (const p of parts)
    run(
      out,
      'brick',
      p.map(([u, d]) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]]),
      profile,
      C.terrace,
    );
  for (const [u, s] of [
    [a, 1],
    [b, -1],
  ]) {
    const q = [F.P(u, FLOOR, 0), F.P(u, FLOOR, -0.36), F.P(u, top, -0.36), F.P(u, top, 0)];
    quad4(out, 'brick', ...(s > 0 ? q : q.reverse()), C.terrace);
  }
  const depth = 2.05;
  const n = 8;
  if (detail < 2) {
    quad4(
      out,
      'paving',
      F.P(a, 0, depth),
      F.P(b, 0, depth),
      F.P(b, FLOOR, 0),
      F.P(a, FLOOR, 0),
      C.paving,
    );
    face(out, 'paving', F, depth, a, b, FOOT, 0, C.paving);
  } else
    for (let i = 1; i < n; i++) {
      const y = FLOOR - (i / n) * FLOOR;
      const [e0, e1] = [((i - 1) / (n - 1)) * depth, (i / (n - 1)) * depth];
      face(out, 'paving', F, e0, a, b, y, y + FLOOR / n, C.coping);
      floor(out, 'paving', F, a, b, e0, e1, y, C.paving);
      if (i === n - 1) face(out, 'paving', F, e1, a, b, FOOT, y, C.coping);
    }
  const w = 0.32;
  for (const [u0, u1] of [
    [a - w, a],
    [b, b + w],
  ]) {
    const S = facade([u1, TERRACE], [0, -1]);
    slab(
      out,
      'brick',
      S,
      -w,
      0,
      [
        [-depth, FOOT],
        [0, FOOT],
        [0, 1.72],
        [-depth, 0.45],
      ],
      C.terrace,
      [],
      { back: true },
    );
    if (detail === 0) continue;
    const m = (u0 + u1) / 2;
    for (const [z, y0, y1] of [
      [TERRACE + depth + 0.1, FOOT, 0.72],
      [TERRACE - 0.18, FLOOR, 1.96],
    ]) {
      const P = facade([m, z], [1, 0]);
      fbox(out, 'brick', P, -0.23, 0.23, y0, y1, -0.23, 0.23, C.coping);
      lathe(
        out,
        'plaster',
        [m, z],
        rows(
          detail === 1
            ? [
                [0.27, y1],
                [0, y1 + 0.3],
              ]
            : [
                [0.24, y1 - 0.02],
                [0.29, y1 + 0.07],
                [0.26, y1 + 0.18],
                [0.12, y1 + 0.28],
                [0, y1 + 0.31],
              ],
        ),
        detail === 3 ? 12 : 8,
        C.white,
        { capTop: false },
      );
    }
  }
  if (detail < 2) return;
  // Two poles with lamps and black flags beside the head of the stair
  for (const [x, z] of [
    [-1.65, 12.6],
    [2.25, 12.7],
  ]) {
    lathe(
      out,
      'opening',
      [x, z],
      rows([
        [0.1, FLOOR],
        [0.09, 2.3],
        [0.045, 2.35],
        [0.035, 6.1],
      ]),
      6,
      C.white,
      { capTop: false },
    );
    lathe(
      out,
      'opening',
      [x, z],
      rows([
        [0.035, 6.1],
        [0.17, 6.2],
        [0.17, 6.4],
        [0.05, 6.52],
      ]),
      8,
      C.cap,
      { capTop: false },
    );
    lathe(
      out,
      'opening',
      [x, z],
      rows([
        [0.05, 6.52],
        [0.3, 6.6],
        [0.04, 6.74],
        [0, 6.75],
      ]),
      8,
      C.white,
      { capTop: false },
    );
    const f = [
      [x + 0.05, 5.75, z],
      [x + 0.05, 4.2, z],
      [x + 0.55, 4.35, z + 0.15],
      [x + 0.3, 5.0, z + 0.1],
    ];
    for (const t of [
      [0, 1, 3],
      [1, 2, 3],
    ]) {
      tri(out, 'opening', ...t.map((i) => f[i]), C.black);
      tri(out, 'opening', ...t.reverse().map((i) => f[i]), C.black);
    }
  }
}

function build(out, detail) {
  terrace(out, detail);
  front(out, detail);
  canopy(out, detail);
  block(out, detail);
  for (const [x, top] of [
    [-9.14, 8.28],
    [-3.49, 7.77],
    [3.67, 7.77],
    [11.4, 8.28],
  ])
    pillar(out, x, top, detail);
  stage(out, detail);
  for (const x of [-5.55, 5.55]) for (const z of [-5.55, 5.55]) minaret(out, x, z, detail);
  octagon(out, detail);
  corners(out, detail);
  dome(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
