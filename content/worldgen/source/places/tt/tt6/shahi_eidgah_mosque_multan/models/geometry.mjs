/** Shahi Eidgah mosque, Multan: long prayer hall with six tiled bays, a raised middle front, one white dome and two corner minarets. */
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
  plaster: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.9 },
  tile: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.5 },
  dome: { slot: 'roof', graph: 'plaster_lime', metallic: 0, roughness: 0.75 },
  roof: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'plaster_lime', metallic: 0, roughness: 0.85 },
  opening: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark doorways and small metal parts',
    roughness: 0.6,
  },
};

const C = {
  cream: rgb('d9cab2'),
  rear: rgb('d3c5ae'),
  white: rgb('e9e2d4'),
  minaret: rgb('e6dac6'),
  dome: rgb('ece5d8'),
  blue: rgb('5e80aa'),
  navy: rgb('364a80'),
  deep: rgb('4a6699'),
  pale: rgb('b3c6d2'),
  turquoise: rgb('57a0a3'),
  field: rgb('9aa2ac'),
  merlon: rgb('4b6494'),
  brick: rgb('c4a684'),
  ledge: rgb('9c9182'),
  green: rgb('3d8b7b'),
  vault: rgb('d3c3a4'),
  vaultB: rgb('c5ab8c'),
  niche: rgb('d8c8ab'),
  line: rgb('a4705a'),
  figure: rgb('b0705c'),
  shade: rgb('2d2a29'),
  canopy: rgb('7f4c3c'),
  lotus: rgb('3a6f60'),
  lotusPale: rgb('b8c8ba'),
  rail: rgb('5c8579'),
  figureBlue: rgb('7d99bb'),
  doorTile: rgb('a3aebb'),
  gilt: rgb('c59b46'),
  roof: rgb('b9ac96'),
  pane: rgb('4c5f5a'),
};

/** Middle of the hall front at the level of the court is the origin; +Z is the court side, to the east, and +X the north end. */
const FOOT = -1.9;
const END = 32.95;
const DEPTH = 15.1;
const PLINTH = 1.47;
const SILL = 0.58;
const [LEDGE, ROOF, BAND, LEAF] = [8.2, 8.1, 8.33, 8.62];
const LEAF_H = 0.56;
const BAYS = [9.55, 18.06, 26.6];
/** Raised middle front: half width, front of the frame, front of the corner piers, rear. */
const MID = {
  half: 5.65,
  frame: 4.85,
  front: 0.76,
  pier: 0.2,
  back: -0.75,
  ledge: 10.3,
  band: 10.45,
  leaf: 10.76,
};
const EIGHTH = Math.PI / 8;
const DOME_Z = -7.16;
const MINARET = [33.2, 0.08];
const TURRET = [5.2, 0.46];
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
const face = (out, slot, F, d, u0, u1, y0, y1, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const rows = (list) => list.map(([r, y]) => [y, r, r]);
const lozenge = (out, slot, F, d, u, y, a, b, color) =>
  quad4(out, slot, F.P(u, y - b, d), F.P(u + a, y, d), F.P(u, y + b, d), F.P(u - a, y, d), color);
/** Wall frame round a point that looks at an angle from +Z toward +X. */
const look = ([x, z], a, d) =>
  facade([x + Math.sin(a) * d, z + Math.cos(a) * d], [Math.cos(a), -Math.sin(a)]);
const EAST = facade([0, 0], [1, 0]);
const MIDDLE = facade([0, MID.front], [1, 0]);
const SOUTH = facade([-END, 0], [0, 1]);
const NORTH = facade([END, 0], [0, -1]);
const WEST = facade([0, -DEPTH], [-1, 0]);
/** Interval on one or the other side of the middle. */
const side = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

/** Pointed arch from the left springing over the crown to the right one. */
function arch(u, half, spring, apex, n) {
  const list = [];
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * (Math.PI / 2);
    list.push([
      half * Math.cos(t),
      (apex - spring) * (0.8 * Math.sin(t) + 0.2 * (1 - Math.cos(t))),
    ]);
  }
  list[n][0] = 0;
  return [
    ...list.map(([a, b]) => [u - a, spring + b]),
    ...list
      .slice(0, n)
      .reverse()
      .map(([a, b]) => [u + a, spring + b]),
  ];
}
/** Arch with many small lobes, for the middle front. */
function lobes(u, half, spring, apex, detail) {
  if (detail < 2) return arch(u, half, spring, apex, 2);
  const m = 13;
  const n = detail === 3 ? 4 : 2;
  const base = arch(0, half, spring, apex, 26);
  const at = (f) => {
    const x = f * (base.length - 1);
    const i = Math.min(base.length - 2, Math.floor(x));
    return [0, 1].map((k) => base[i][k] + (base[i + 1][k] - base[i][k]) * (x - i));
  };
  const list = [];
  for (let i = 0; i < m * n; i++) {
    const [x, y] = at(i / (m * n));
    const s = 0.95 + 0.05 * Math.abs(Math.sin(((i % n) / n) * Math.PI));
    list.push([u + x * s, spring + (y - spring) * s]);
  }
  return [...list, [u + half * 0.95, spring]];
}
/** Reveals of an opening along a path from left to right over the crown. */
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
/** Wall field around an arch that stands on the lower edge. */
const around = (path, u0, u1, y0, y1) => [
  [u0, y0],
  [path[0][0], y0],
  ...path,
  [path.at(-1)[0], y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
/** Height of an arch above a point of its base. */
function archTop(path, x) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    if (x >= a[0] && x <= b[0])
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(1e-6, b[0] - a[0]);
  }
  return -Infinity;
}

/** Glazed tile panel with a simple figure. */
function panel(out, F, d, [u0, u1, y0, y1], detail) {
  const [u, y, a, b] = [(u0 + u1) / 2, (y0 + y1) / 2, (u1 - u0) / 2, (y1 - y0) / 2];
  face(out, 'tile', F, d + 0.03, u0, u1, y0, y1, detail === 3 ? C.blue : C.deep);
  if (detail < 3) return;
  if (a > 0.3 && b > 0.3) {
    const e = [a - 0.07, b - 0.07];
    const p = [
      [-e[0], -e[1]],
      [e[0], -e[1]],
      [e[0], e[1] * 0.45],
      [e[0] * 0.55, e[1] * 0.82],
      [0, e[1]],
      [-e[0] * 0.55, e[1] * 0.82],
      [-e[0], e[1] * 0.45],
    ].map(([p0, p1]) => F.P(u + p0, y + p1, d + 0.06));
    for (let k = 1; k < 6; k++) tri(out, 'tile', p[0], p[k], p[k + 1], C.navy);
    lozenge(out, 'tile', F, d + 0.09, u, y, a * 0.4, b * 0.55, C.figureBlue);
  } else {
    face(out, 'tile', F, d + 0.06, u0 + 0.05, u1 - 0.05, y0 + 0.05, y1 - 0.05, C.navy);
    lozenge(
      out,
      'tile',
      F,
      d + 0.09,
      u,
      y,
      Math.max(0.05, a - 0.1),
      Math.max(0.05, b - 0.12),
      C.figureBlue,
    );
  }
}
/** Tile field over an arch with its strips down to the plinth. */
function tileArch(out, F, d, u, half, spring, apex, w, y0, y1, detail, color = C.blue) {
  const path = arch(u, half, spring, apex, detail === 3 ? 7 : detail === 2 ? 4 : 2);
  const outline = around(path, u - w, u + w, y0, y1);
  if (detail === 3) slab(out, 'tile', F, d, d + 0.04, outline, color);
  else sheet(out, 'tile', F, d + 0.04, outline, color);
  if (detail < 3) return;
  const e = d + 0.07;
  for (const [a, b, c, g] of [
    [u - w, u + w, y1 - 0.07, y1],
    [u - w, u - w + 0.06, y0, y1 - 0.07],
    [u + w - 0.06, u + w, y0, y1 - 0.07],
  ])
    face(out, 'tile', F, e, a, b, c, g, C.navy);
  const p = 0.27;
  for (let i = -8; i <= 8; i++)
    for (let j = 1; j < 12; j++) {
      const [x, y] = [u + i * p, y1 - 0.07 - j * p * 0.62];
      if ((i + j) % 2 || Math.abs(x - u) > w - 0.2 || y < spring) continue;
      if (
        y - 0.1 < archTop(path, x) ||
        y - 0.1 < archTop(path, x - 0.1) ||
        y - 0.1 < archTop(path, x + 0.1)
      )
        continue;
      lozenge(out, 'tile', F, e, x, y, 0.1, 0.075, j % 3 ? C.pale : C.navy);
    }
}

/**
 * Deep niche with splayed sides, a doorway in the back and a painted half dome above a band.
 * All depths count from the wall frame.
 */
function niche(out, F, u, q, detail) {
  const { half, back, d0, depth, spring, apex, band, door, tiled } = q;
  const plan = [
    [-half, d0],
    [-half, d0 - 0.15],
    [-back, -depth],
    [back, -depth],
    [half, d0 - 0.15],
    [half, d0],
  ].map(([a, d]) => [u + a, d]);
  const slot = 'plaster';
  const low = tiled ? C.white : C.green;
  const wall = tiled ? C.white : C.niche;
  const D = depth + 0.75;
  // Floor with the doorway behind it
  const P = (p, y) => F.P(p[0], y, p[1]);
  quad4(
    out,
    'plinth',
    P(plan[0], SILL),
    P(plan[5], SILL),
    P(plan[4], SILL),
    P(plan[1], SILL),
    C.ledge,
  );
  quad4(
    out,
    'plinth',
    P(plan[1], SILL),
    P(plan[4], SILL),
    P(plan[3], SILL),
    P(plan[2], SILL),
    C.ledge,
  );
  floor(out, 'plinth', F, u - door.half, u + door.half, -D, -depth, SILL, C.ledge);
  for (const i of detail < 2 ? [1, 3] : [0, 1, 3, 4]) {
    const [a, b] =
      detail < 2 ? (i === 1 ? [plan[0], plan[2]] : [plan[3], plan[5]]) : [plan[i], plan[i + 1]];
    quad4(out, 'plinth', P(a, SILL), P(b, SILL), P(b, PLINTH), P(a, PLINTH), low);
    quad4(
      out,
      slot,
      P(a, PLINTH),
      P(b, PLINTH),
      P(b, band[0]),
      P(a, band[0]),
      detail < 2 && tiled ? C.field : wall,
    );
  }
  // Back wall around the door
  const n = detail === 3 ? 6 : detail === 2 ? 3 : 2;
  const path = arch(u, door.half, door.spring, door.apex, n);
  for (const s of [-1, 1])
    face(
      out,
      'plinth',
      F,
      -depth,
      ...(s < 0 ? [u - back, u - door.half] : [u + door.half, u + back]),
      SILL,
      PLINTH,
      low,
    );
  sheet(out, slot, F, -depth, around(path, u - back, u + back, PLINTH, band[0]), wall);
  tileArch(
    out,
    F,
    -depth,
    u,
    door.half + 0.05,
    door.spring,
    door.apex + 0.05,
    back - 0.04,
    PLINTH + 0.02,
    band[0] - 0.06,
    detail < 3 ? 1 : 2,
    tiled ? C.blue : C.doorTile,
  );
  reveal(
    out,
    slot,
    F,
    -D,
    -depth,
    [[u - door.half, SILL], ...path, [u + door.half, SILL]],
    tiled ? C.vaultB : C.green,
  );
  face(out, 'opening', F, -D, u - door.half, u + door.half, SILL, door.apex, C.shade);
  // Band and half dome
  const line = plan.map(([a, d]) => [F.P(a, 0, d)[0], F.P(a, 0, d)[2]]);
  const short = detail < 2 ? [line[0], line[2], line[3], line[5]] : line;
  if (tiled) {
    run(
      out,
      'tile',
      short,
      [
        [0, band[0]],
        [0.02, band[0] + 0.02],
        [0.02, band[1] - 0.12],
      ],
      detail === 3 ? C.navy : C.deep,
    );
    run(
      out,
      slot,
      short,
      detail === 3
        ? [
            [0.02, band[1] - 0.12],
            [0.09, band[1] - 0.09],
            [0.09, band[1] - 0.02],
            [0, band[1]],
          ]
        : [
            [0.02, band[1] - 0.12],
            [0, band[1]],
          ],
      C.white,
    );
  } else
    run(
      out,
      slot,
      short,
      detail === 3
        ? [
            [0, band[0]],
            [0.03, band[0] + 0.02],
            [0.03, band[1] - 0.13],
            [0.1, band[1] - 0.1],
            [0.1, band[1] - 0.03],
            [0, band[1]],
          ]
        : [
            [0, band[0]],
            [0, band[1]],
          ],
      C.niche,
    );
  const [m, r] = [
    [4, 2],
    [6, 2],
    [12, 4],
    [20, 7],
  ][detail];
  const plain = arch(u, half, spring, apex, 12);
  const curve = [[u - half, band[1]], ...plain, [u + half, band[1]]];
  const along = (list) => {
    const l = [0];
    for (let i = 1; i < list.length; i++)
      l.push(l[i - 1] + Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]));
    return (t) => {
      const s = t * l.at(-1);
      let i = 0;
      while (i < list.length - 2 && l[i + 1] < s) i++;
      const f = (s - l[i]) / Math.max(1e-9, l[i + 1] - l[i]);
      return [0, 1].map((k) => list[i][k] + (list[i + 1][k] - list[i][k]) * f);
    };
  };
  const [up, foot] = [
    along(curve),
    along(detail < 2 ? [plan[0], plan[2], plan[3], plan[5]] : plan),
  ];
  const at = (i, j) => {
    const [a, b] = [up(i / m), foot(i / m)];
    const p = (j / r) * (Math.PI / 2);
    const c = 1 - Math.cos(p);
    return F.P(
      b[0] + (a[0] - b[0]) * c,
      band[1] + (a[1] - band[1]) * Math.sin(p),
      b[1] + (d0 - b[1]) * c,
    );
  };
  for (let j = 0; j < r; j++)
    for (let i = 0; i < m; i++) {
      const g = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (i === 0) tri(out, slot, g[0], g[1], g[2], C.vault);
      else if (i === m - 1) tri(out, slot, g[0], g[1], g[3], C.vault);
      else quad4(out, slot, ...g, C.vault);
      if (detail < 3 || (i + j) % 2 || i === 0 || i === m - 1 || j === r - 1) continue;
      const [e1, e2] = [0, 1].map((k) =>
        [0, 1, 2].map(
          (x) => (g[1 + k][x] + g[(2 + k) % 4][x] - g[k ? 0 : 0][x] - g[k ? 1 : 3][x]) / 2,
        ),
      );
      const c = [
        e1[1] * e2[2] - e1[2] * e2[1],
        e1[2] * e2[0] - e1[0] * e2[2],
        e1[0] * e2[1] - e1[1] * e2[0],
      ];
      const l = Math.hypot(...c);
      const mid = (a, b) => [0, 1, 2].map((x) => (g[a][x] + g[b][x]) / 2);
      const z = [0, 1, 2].map((x) => (g[0][x] + g[1][x] + g[2][x] + g[3][x]) / 4);
      const t = [mid(0, 1), mid(1, 2), mid(2, 3), mid(3, 0)].map((p) =>
        p.map((v, x) => z[x] + (v - z[x]) * 0.6 + (c[x] / l) * 0.035),
      );
      quad4(out, slot, ...t, j === 0 ? C.blue : (i + 2 * j) % 3 ? C.figure : C.deep);
    }
  // Panels on the splayed sides
  if (detail < 2) return;
  for (const [a, b] of [
    [plan[1], plan[2]],
    [plan[3], plan[4]],
  ]) {
    const [A, B] = [F.P(a[0], 0, a[1]), F.P(b[0], 0, b[1])];
    const l = Math.hypot(B[0] - A[0], B[2] - A[2]);
    const G = facade([A[0], A[2]], [(B[0] - A[0]) / l, (B[2] - A[2]) / l]);
    const top = band[0] - 0.1;
    const h = top - PLINTH - 0.1;
    for (const [c0, c1] of [
      [0.07, 0.48],
      [0.52, 0.93],
    ])
      for (const [r0, r1] of [
        [0, 0.36],
        [0.41, 0.56],
        [0.61, 1],
      ]) {
        const w = [c0 * l, c1 * l, PLINTH + 0.1 + r0 * h, PLINTH + 0.1 + r1 * h];
        if (tiled) panel(out, G, 0, w, detail);
        else {
          face(out, slot, G, 0.03, ...w, C.line);
          face(out, slot, G, 0.06, w[0] + 0.05, w[1] - 0.05, w[2] + 0.05, w[3] - 0.05, C.vault);
        }
      }
  }
}

/** Row of leaf battlements on a tiled band; the band stands on the ledge. */
function battlement(out, F, u0, u1, y0, y1, detail, plain = false) {
  const t = 0.16;
  const slot = 'tile';
  face(out, slot, F, 0, u0, u1, y0, y1, plain ? C.rear : C.merlon);
  floor(out, slot, F, u0, u1, -t, 0, y1, C.brick);
  if (detail === 0) return;
  const n = Math.round((u1 - u0) / (detail === 1 ? 1.1 : 0.55));
  const w = (u1 - u0) / n;
  const shape =
    detail === 3 && !plain
      ? [
          [-0.27, 0],
          [0.27, 0],
          [0.2, 0.14],
          [0.45, 0.4],
          [0.42, 0.62],
          [0.17, 0.84],
          [0, 1],
          [-0.17, 0.84],
          [-0.42, 0.62],
          [-0.45, 0.4],
          [-0.2, 0.14],
        ]
      : detail === 1
        ? [
            [-0.46, 0],
            [0.46, 0],
            [0, 0.95],
          ]
        : [
            [-0.3, 0],
            [0.3, 0],
            [0.44, 0.5],
            [0, 1],
            [-0.44, 0.5],
          ];
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w;
    const g = shape.map(([a, b]) => [u + a * w, y1 + b * LEAF_H]);
    const B = facade(
      [F.P(0, 0, -t)[0], F.P(0, 0, -t)[2]],
      F.along.map((v) => -v),
    );
    if (detail === 3 && !plain) {
      const o = [u, y1 + 0.5 * LEAF_H];
      const small = g.map(([a, b], k) =>
        k < 2
          ? [o[0] + (a - o[0]) * 0.8, b + 0.03]
          : [o[0] + (a - o[0]) * 0.74, o[1] + (b - o[1]) * 0.74],
      );
      sheet(out, slot, F, 0, g, C.pale);
      sheet(out, slot, F, 0.03, small, C.navy);
      for (let k = 1; k < g.length; k++) {
        const [a, b] = [g[k], g[(k + 1) % g.length]];
        quad4(
          out,
          slot,
          F.P(a[0], a[1], -t),
          F.P(b[0], b[1], -t),
          F.P(b[0], b[1], 0),
          F.P(a[0], a[1], 0),
          C.brick,
        );
      }
    } else sheet(out, slot, F, -t / 2, g, plain ? C.rear : C.merlon);
    sheet(
      out,
      slot,
      B,
      detail === 3 && !plain ? 0 : -t / 2,
      g.map(([a, b]) => [-a, b]),
      C.brick,
    );
  }
}

/** Tile panels of one wing beside its bays, given for the north side. */
const PANELS = (() => {
  const list = [];
  const big = [
    [7.35, 6.1],
    [5.85, 4.65],
    [4.35, 3.15],
    [2.85, 1.67],
  ];
  const small = [
    [7.32, 6.65],
    [6.4, 6.05],
    [5.85, 5.2],
    [4.95, 4.6],
    [4.35, 3.7],
    [3.5, 3.15],
    [2.9, 2.2],
    [2.02, 1.67],
  ];
  for (const u of [12.3, 20.8]) {
    for (const [a, b] of [
      [u + 0.55, u + 1.3],
      [u + 1.7, u + 2.45],
    ])
      for (const [y1, y0] of big) list.push([a, b, y0, y1]);
    for (const a of [u, u + 2.68]) for (const [y1, y0] of small) list.push([a, a + 0.28, y0, y1]);
  }
  for (const [a, b] of [
    [6.7, 6.95],
    [5.95, 6.3],
    [29.3, 29.58],
    [30.9, 31.18],
  ])
    for (const [y1, y0] of small) list.push([a, b, y0, y1]);
  for (const [y1, y0] of big) list.push([29.87, 30.6, y0, y1]);
  for (let u = 5.95, i = 0; u < 31.3; i++) {
    const w = i % 2 ? 0.36 : 0.98;
    list.push([u, Math.min(31.4, u + w), 7.6, 7.93]);
    u += w + 0.19;
  }
  return list;
})();

/** One wing of the front with its three bays. */
function wing(out, s, detail) {
  const F = EAST;
  const [a, b] = side(s, MID.half, END);
  const q = {
    half: 2.25,
    back: 1.42,
    d0: 0,
    depth: 1.23,
    spring: 4.85,
    apex: 6.97,
    band: [4.1, 4.5],
    door: { half: 1.05, spring: 3.0, apex: 3.94 },
  };
  const n = detail === 3 ? 7 : detail === 2 ? 4 : 2;
  if (detail === 0) {
    face(out, 'plinth', F, 0, a, b, FOOT, PLINTH, C.green);
    face(out, 'plaster', F, 0, a, b, PLINTH, LEDGE, C.field);
    for (const u of BAYS.map((v) => v * s)) {
      sheet(
        out,
        'plaster',
        F,
        0.06,
        [
          [u - 2.25, SILL],
          [u + 2.25, SILL],
          [u + 2.25, 5.3],
          [u, 6.9],
          [u - 2.25, 5.3],
        ],
        C.vaultB,
      );
      face(out, 'opening', F, 0.12, u - 1.05, u + 1.05, SILL, 3.7, C.shade);
    }
  } else {
    const holes = BAYS.map((v) => [
      [v * s - q.half, SILL],
      ...arch(v * s, q.half, q.spring, q.apex, n),
      [v * s + q.half, SILL],
    ]);
    sheet(out, 'plaster', F, 0, box4(a, b, FOOT, LEDGE), detail === 1 ? C.field : C.cream, holes);
    for (const v of BAYS) {
      niche(out, F, v * s, q, detail);
      tileArch(out, F, 0, v * s, q.half, q.spring, q.apex, 2.49, PLINTH + 0.02, 7.27, detail);
      // Two low steps in front of the sill
      fbox(
        out,
        'plinth',
        F,
        v * s - 2.25,
        v * s + 2.25,
        detail === 1 ? FOOT : 0.4,
        SILL,
        0,
        0.05,
        C.green,
      );
      if (detail < 2) continue;
      fbox(out, 'plinth', F, v * s - 2.2, v * s + 2.2, FOOT, 0.2, 0, 0.62, C.green);
      fbox(out, 'plinth', F, v * s - 2.2, v * s + 2.2, 0.2, 0.4, 0, 0.32, C.green);
    }
    // Green plinth between the bays
    const cuts = BAYS.flatMap((v) => side(s, v - q.half, v + q.half)).sort((p, r) => p - r);
    const ends = [a, ...cuts, b];
    for (let i = 0; i < ends.length; i += 2)
      if (detail === 3)
        fbox(out, 'plinth', F, ends[i], ends[i + 1], FOOT, PLINTH, 0, 0.07, C.green);
      else face(out, 'plinth', F, 0.05, ends[i], ends[i + 1], FOOT, PLINTH, C.green);
    if (detail >= 2)
      for (const [u0, u1, y0, y1] of PANELS) panel(out, F, 0, [...side(s, u0, u1), y0, y1], detail);
  }
}

/** South and north ends: a doorway between two blind arches under two rows of tile panels. */
function end(out, s, detail) {
  const F = s < 0 ? SOUTH : NORTH;
  const at = (z0, z1) => (s < 0 ? [z0, z1] : [-z1, -z0]);
  const [a, b] = at(-DEPTH, 0);
  if (detail === 0) {
    face(out, 'plinth', F, 0, a, b, FOOT, PLINTH, C.green);
    face(out, 'plaster', F, 0, a, b, PLINTH, LEDGE, C.field);
    for (const z of [-10.7, -6.9, -3.1])
      face(
        out,
        'opening',
        F,
        0.06,
        ...at(z - 1, z + 1),
        SILL,
        3.6,
        z === -6.9 ? C.shade : C.vaultB,
      );
    return;
  }
  const n = detail === 3 ? 6 : detail === 2 ? 3 : 2;
  const mid = (z) => (s < 0 ? z : -z);
  const list = [-10.7, -6.9, -3.1].map((z) => ({
    z,
    u: mid(z),
    path: arch(mid(z), 1.12, 2.9, 3.95, n),
  }));
  sheet(
    out,
    'plaster',
    F,
    0,
    box4(a, b, FOOT, LEDGE),
    detail === 1 ? C.field : C.cream,
    list.map(({ u, path }) => [[u - 1.12, SILL], ...path, [u + 1.12, SILL]]),
  );
  const cuts = [a];
  for (const { z, u, path } of list) {
    const open = z === -6.9;
    const d = open ? 1.1 : 0.4;
    reveal(out, 'plaster', F, -d, 0, [[u - 1.12, SILL], ...path, [u + 1.12, SILL]], C.niche);
    floor(out, 'plinth', F, u - 1.12, u + 1.12, -d, 0, SILL, C.ledge);
    face(
      out,
      open ? 'opening' : 'plaster',
      F,
      -d,
      u - 1.12,
      u + 1.12,
      SILL,
      3.95,
      open ? C.shade : C.niche,
    );
    if (!open && detail === 3) {
      sheet(
        out,
        'plaster',
        F,
        -d + 0.03,
        [[u - 0.42, 1.5], [u + 0.42, 1.5], ...arch(u, 0.42, 2.35, 2.85, 4).reverse()],
        C.line,
      );
      sheet(
        out,
        'plaster',
        F,
        -d + 0.06,
        [[u - 0.35, 1.57], [u + 0.35, 1.57], ...arch(u, 0.35, 2.33, 2.77, 4).reverse()],
        C.vault,
      );
    }
    tileArch(out, F, 0, u, 1.17, 2.95, 4.0, 1.42, PLINTH + 0.02, 4.28, detail === 1 ? 1 : 2);
    cuts.push(u - 1.12, u + 1.12);
    face(out, 'plinth', F, 0.05, u - 1.12, u + 1.12, FOOT, SILL, C.green);
  }
  cuts.push(b);
  cuts.sort((p, r) => p - r);
  for (let i = 0; i < cuts.length; i += 2)
    face(out, 'plinth', F, 0.05, cuts[i], cuts[i + 1], FOOT, PLINTH, C.green);
  if (detail < 2) return;
  const add = (z0, z1, y0, y1) => panel(out, F, 0, [...at(z0, z1), y0, y1], detail);
  for (let i = 0; i < 12; i++) {
    const z = -14.6 + i * 1.13;
    add(z, z + (i % 2 ? 0.45 : 0.85), 4.57, 4.9);
    add(z, z + (i % 2 ? 0.45 : 0.85), 7.62, 7.95);
  }
  for (const c of [-10.7, -3.1])
    for (const [p, r] of [
      [-1.35, -0.75],
      [-0.35, 0.35],
      [0.75, 1.35],
    ])
      add(c + p, c + r, 5.25, 7.2);
  for (let i = -2; i <= 2; i++)
    for (const [y0, y1] of [
      [5.25, 5.95],
      [6.15, 6.45],
      [6.65, 7.2],
    ])
      add(-6.9 + i * 0.78 - 0.27, -6.9 + i * 0.78 + 0.27, y0, y1);
  for (const z of [-14.3, -8.95, -4.85])
    for (const [y0, y1] of [
      [1.7, 2.3],
      [2.5, 2.85],
      [3.05, 3.65],
      [3.85, 4.2],
    ])
      if (z < -14 || detail === 3) add(z - 0.16, z + 0.16, y0, y1);
}

/** Rear wall, plain: no open photograph shows it. */
function rear(out, detail) {
  const F = WEST;
  if (detail === 0) {
    face(out, 'plaster', F, 0, -END, END, FOOT, LEDGE, C.rear);
    return;
  }
  face(out, 'plinth', F, 0, -END, END, FOOT, PLINTH, C.green);
  face(out, 'plaster', F, 0, -END, END, PLINTH, LEDGE, C.rear);
  for (const u of [-32.3, -22.3, -13.8, -5.3, 5.3, 13.8, 22.3, 32.3])
    fbox(out, 'plaster', F, u - 0.6, u + 0.6, FOOT, LEDGE - 0.02, 0, 0.18, C.rear, {});
}

/** Ledge and battlements of the hall, its roof and the parapet back. */
function crown(out, detail) {
  const line = (list) => list.map(([x, z]) => [x, z]);
  const whole = turned(rect(-END, END, -DEPTH, 0), -1);
  const ring = [
    [MID.half, 0],
    [END, 0],
    [END, -DEPTH],
    [-END, -DEPTH],
    [-END, 0],
    [-MID.half, 0],
  ];
  if (detail)
    run(
      out,
      'plaster',
      line(ring),
      detail === 1
        ? [
            [0, LEDGE],
            [0.14, LEDGE + 0.1],
            [0, BAND],
          ]
        : [
            [0, LEDGE],
            [0.1, LEDGE + 0.03],
            [0.15, LEDGE + 0.1],
            [0, BAND],
          ],
      C.ledge,
    );
  const y0 = detail ? BAND : LEDGE;
  const y1 = detail ? LEAF : 8.92;
  battlement(out, EAST, MID.half, END, y0, y1, detail);
  battlement(out, EAST, -END, -MID.half, y0, y1, detail);
  battlement(out, SOUTH, -DEPTH, 0, y0, y1, detail);
  battlement(out, NORTH, 0, DEPTH, y0, y1, detail);
  battlement(out, WEST, -END, END, y0, y1, detail, true);
  const t = detail ? 0.16 : 0;
  const inner = [
    [MID.half, -t],
    [END - t, -t],
    [END - t, -DEPTH + t],
    [-END + t, -DEPTH + t],
    [-END + t, -t],
    [-MID.half, -t],
  ];
  // Parapet back, seen from the roof
  for (let i = 0; i + 1 < inner.length && detail; i++) {
    const [p, q] = [inner[i], inner[i + 1]];
    quad4(
      out,
      'plaster',
      [q[0], ROOF, q[1]],
      [p[0], ROOF, p[1]],
      [p[0], y1, p[1]],
      [q[0], y1, q[1]],
      C.rear,
    );
  }
  deck(
    out,
    'roof',
    detail ? turned(rect(-END + t, END - t, -DEPTH + t, -t), -1) : whole,
    detail ? ROOF : 8.7,
    C.roof,
  );
}

/** Raised middle front with the great arch, its writing panel and tile columns. */
function middle(out, detail) {
  const F = MIDDLE;
  const { half, frame, front, pier, back, ledge, band, leaf } = MID;
  const sides = [
    [
      [frame, front],
      [frame, pier],
      [half, pier],
      [half, 0],
    ],
    [
      [-half, 0],
      [-half, pier],
      [-frame, pier],
      [-frame, front],
    ],
  ];
  const above = [
    [half, 0],
    [half, back],
    [-half, back],
    [-half, 0],
  ];
  const shell = () => {
    for (const p of sides)
      run(
        out,
        'plaster',
        p,
        [
          [0, FOOT],
          [0, ledge],
        ],
        C.cream,
      );
    run(
      out,
      'plaster',
      above,
      [
        [0, detail ? ROOF : LEDGE],
        [0, ledge],
      ],
      C.cream,
    );
  };
  const q = {
    half: 2.8,
    back: 1.95,
    d0: -0.32,
    depth: 1.45,
    spring: 6.15,
    apex: 8.6,
    band: [5.1, 5.55],
    door: { half: 1.55, spring: 3.6, apex: 4.89 },
    tiled: true,
  };
  if (detail === 0) {
    face(out, 'plaster', F, 0, -frame, frame, FOOT, ledge, C.field);
    sheet(
      out,
      'plaster',
      F,
      0.06,
      [
        [-2.75, SILL],
        [2.75, SILL],
        [2.75, 6.8],
        [0, 8.5],
        [-2.75, 6.8],
      ],
      C.vaultB,
    );
    face(out, 'opening', F, 0.12, -1.55, 1.55, SILL, 4.6, C.shade);
    shell();
  } else {
    shell();
    const head = lobes(0, 2.8, 6.15, 8.6, detail);
    const path = [[head[0][0], SILL], ...head, [head.at(-1)[0], SILL]];
    const IN = 0.1;
    // Frame of tile columns, open below for the recessed white field
    slab(
      out,
      'plaster',
      F,
      -IN,
      0,
      [
        [-frame, FOOT],
        [-3.05, FOOT],
        [-3.05, 8.87],
        [3.05, 8.87],
        [3.05, FOOT],
        [frame, FOOT],
        [frame, ledge],
        [-frame, ledge],
      ],
      detail === 1 ? C.field : C.cream,
    );
    sheet(
      out,
      'plaster',
      F,
      -IN,
      [[-3.05, SILL], path[0], ...head, path.at(-1), [3.05, SILL], [3.05, 8.87], [-3.05, 8.87]],
      C.white,
    );
    if (detail >= 2) reveal(out, 'plaster', F, q.d0, -IN, path, C.white);
    niche(out, F, 0, detail === 1 ? { ...q, d0: -IN } : q, detail);
    // White base, sill step
    if (detail >= 2) {
      fbox(out, 'plinth', F, -frame, -2.62, FOOT, PLINTH, -IN, 0.05, C.white);
      fbox(out, 'plinth', F, 2.62, frame, FOOT, PLINTH, -IN, 0.05, C.white);
      for (const s of [-1, 1])
        face(out, 'tile', F, 0.08, ...side(s, 2.62, frame), 1.28, 1.36, C.deep);
    }
    fbox(out, 'plinth', F, -2.62, 2.62, FOOT, SILL, -0.35, 0.04, C.white);
    fbox(out, 'plinth', F, -3.0, 3.2, FOOT, 0.38, 0.04, 0.45, C.white);
    // Writing panel
    face(out, 'tile', F, 0.03, -3.15, 3.15, 9.14, 10.1, C.turquoise);
    face(out, 'plaster', F, 0.06, -3.0, 3.0, 9.28, 9.96, C.white);
    if (detail === 3)
      for (let i = 0; i < 46; i++) {
        const u = -2.88 + i * 0.128;
        const h = [0.2, 0.34, 0.14, 0.28, 0.18, 0.38, 0.24][(i * 5) % 7];
        face(
          out,
          'tile',
          F,
          0.09,
          u,
          u + (i % 3 ? 0.035 : 0.09),
          9.62 - h * 0.6,
          9.62 + h * 0.6,
          C.pane,
        );
      }
    else if (detail === 2) face(out, 'tile', F, 0.09, -2.85, 2.85, 9.55, 9.68, C.field);
    if (detail >= 2) {
      for (const [a, b, c, d] of [
        [-3.05, -2.95, PLINTH, 8.87],
        [2.95, 3.05, PLINTH, 8.87],
        [-2.95, 2.95, 8.77, 8.87],
      ])
        face(out, 'tile', F, -IN + 0.03, a, b, c, d, C.deep);
      let y = 1.62;
      for (let i = 0; y < 9.9; i++) {
        const h = i % 2 ? 0.42 : 0.92;
        const top = Math.min(10.12, y + h);
        for (const s of [-1, 1]) {
          panel(out, F, 0, [...side(s, 3.98, 4.58), y, top], detail);
          panel(out, F, 0, [...side(s, 3.32, 3.64), y, top], detail);
        }
        y = top + 0.18;
      }
    }
  }
  // Ledge, tiled band and battlements
  const ring = turned(
    [
      [-frame, front],
      [frame, front],
      [frame, pier],
      [half, pier],
      [half, back],
      [-half, back],
      [-half, pier],
      [-frame, pier],
    ],
    -1,
  );
  const y0 = detail ? band : ledge;
  const y1 = detail ? leaf : 11.05;
  if (detail)
    sweep(
      out,
      'plaster',
      ring,
      [
        [0, ledge],
        [0.13, ledge + 0.05],
        [0.13, ledge + 0.1],
        [0, band],
      ],
      C.ledge,
    );
  battlement(out, F, -frame + 0.05, frame - 0.05, y0, y1, detail);
  battlement(out, facade([-half, 0], [0, 1]), back, pier, y0, y1, detail);
  battlement(out, facade([half, 0], [0, -1]), -pier, -back, y0, y1, detail);
  const T = facade([0, back], [-1, 0]);
  face(out, 'plaster', T, 0, -half, half, y0, y1, C.cream);
  for (const s of [-1, 1]) {
    const S = facade([s * (frame - (detail ? 0 : 0.05)), 0], [0, -s]);
    quad4(
      out,
      'plaster',
      S.P(-s * front, y0, 0),
      S.P(-s * pier, y0, 0),
      S.P(-s * pier, y1, 0),
      S.P(-s * front, y1, 0),
      C.cream,
    );
    face(out, 'plaster', facade([0, pier], [1, 0]), 0, ...side(s, frame, half), y0, y1, C.cream);
  }
  deck(out, 'roof', ring, y1 - 0.01, C.roof);
}

/** Slender turret on a corner of the middle front, from its vase-shaped foot to the finial. */
function turret(out, s, detail) {
  const at = [s * TURRET[0], TURRET[1]];
  const o = { rotation: EIGHTH, capTop: false };
  const W = 'plaster';
  if (detail < 2) {
    const n = detail ? 8 : 4;
    if (detail)
      lathe(
        out,
        'plinth',
        at,
        rows([
          [0.46, FOOT],
          [0.46, 0.5],
          [0.28, 1],
          [0.4, 2.2],
        ]),
        n,
        C.green,
        o,
      );
    lathe(
      out,
      W,
      at,
      rows([
        [0.44, detail ? 2.2 : FOOT],
        [0.42, 12.55],
        [0.56, 13.1],
      ]),
      n,
      C.minaret,
      o,
    );
    lathe(
      out,
      W,
      at,
      rows([
        [0.56, 13.1],
        [0.44, 13.2],
        [0.44, 14.2],
      ]),
      n,
      detail ? C.pane : C.minaret,
      { ...o, capTop: false },
    );
    lathe(
      out,
      W,
      at,
      rows([
        [0.6, 14.25],
        [0.46, 14.42],
        [0.52, 14.75],
        [0, 15.5],
      ]),
      n,
      C.minaret,
      o,
    );
    return;
  }
  // Green vase on a square foot
  const B = facade(at, [1, 0]);
  fbox(out, 'plinth', B, -0.46, 0.46, FOOT, 0.5, -0.3, 0.46, C.green);
  lathe(
    out,
    'plinth',
    at,
    rows([
      [0.44, 0.5],
      [0.42, 0.62],
      [0.3, 0.78],
      [0.24, 1.0],
      [0.27, 1.25],
      [0.4, 1.33],
      [0.4, 1.42],
      [0.33, 1.5],
      [0.36, 1.62],
      [0.45, 1.95],
      [0.47, 2.2],
      [0.4, 2.24],
    ]),
    8,
    C.green,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows([
      [0.42, 2.2],
      [0.42, LEDGE + 0.02],
      [0.5, LEDGE + 0.05],
      [0.5, LEDGE + 0.12],
      [0.42, BAND],
    ]),
    8,
    C.minaret,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows([
      [0.42, BAND],
      [0.42, 10.3],
      [0.52, 10.35],
      [0.52, 10.42],
      [0.42, 10.46],
    ]),
    8,
    C.minaret,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows([
      [0.42, 10.46],
      [0.4, 12.55],
      [0.46, 12.6],
      [0.45, 12.68],
      [0.5, 12.82],
      [0.56, 13.02],
      [0.54, 13.1],
    ]),
    8,
    C.minaret,
    o,
  );
  lathe(
    out,
    'tile',
    at,
    rows([
      [0.55, 13.1],
      [0.55, 13.36],
      [0.5, 13.36],
      [0.5, 13.14],
      [0.42, 13.14],
    ]),
    8,
    C.rail,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows([
      [0.44, 13.1],
      [0.44, 14.22],
    ]),
    8,
    C.minaret,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows([
      [0.44, 14.2],
      [0.6, 14.26],
      [0.6, 14.3],
      [0.46, 14.4],
    ]),
    8,
    C.minaret,
    o,
  );
  const n = detail === 3 ? 16 : 8;
  lathe(
    out,
    W,
    at,
    rows([
      [0.46, 14.4],
      [0.53, 14.6],
      [0.54, 14.78],
      [0.47, 15.0],
      [0.3, 15.2],
      [0.1, 15.38],
    ]),
    n,
    C.white,
    { capTop: false },
  );
  lathe(
    out,
    'opening',
    at,
    rows([
      [0.1, 15.38],
      [0.03, 15.5],
      [0.075, 15.58],
      [0.03, 15.66],
      [0.06, 15.74],
      [0.02, 15.82],
      [0.02, 16.12],
      [0.11, 16.16],
      [0, 16.22],
    ]),
    6,
    C.pane,
    { capTop: false },
  );
  for (let k = 0; k < 8; k++) {
    const F = look(at, k * 2 * EIGHTH, 0.44 * Math.cos(EIGHTH));
    if (detail === 3)
      sheet(
        out,
        'opening',
        F,
        0.03,
        [[-0.1, 13.3], [0.1, 13.3], ...arch(0, 0.1, 13.95, 14.12, 2).reverse()],
        C.pane,
      );
    else face(out, 'opening', F, 0.03, -0.1, 0.1, 13.3, 14.08, C.pane);
  }
}

/** Corner minaret of eight sides with a balcony, an open lantern and a ribbed dome. */
function minaret(out, s, detail) {
  const at = [s * MINARET[0], MINARET[1]];
  const o = { rotation: EIGHTH, capTop: false };
  const W = 'plaster';
  const n = [5, 8, 8, 8][detail];
  if (detail === 0) {
    lathe(
      out,
      W,
      at,
      rows([
        [1.36, FOOT],
        [1.2, 15.7],
        [1.75, 17.2],
        [1.75, 17.7],
      ]),
      n,
      C.minaret,
      o,
    );
    lathe(
      out,
      W,
      at,
      rows([
        [1.15, 17.7],
        [1.15, 19.9],
      ]),
      n,
      C.field,
      { ...o, capTop: false },
    );
    lathe(
      out,
      W,
      at,
      rows([
        [2.05, 19.9],
        [1.15, 20.5],
      ]),
      n,
      C.canopy,
      o,
    );
    lathe(
      out,
      W,
      at,
      rows([
        [1.2, 20.5],
        [1.28, 21.4],
        [0, 22.7],
      ]),
      n,
      C.minaret,
      o,
    );
    return;
  }
  lathe(
    out,
    'plinth',
    at,
    rows([
      [1.42, FOOT],
      [1.42, 1.55],
    ]),
    n,
    C.green,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows(
      detail === 1
        ? [
            [1.42, 1.55],
            [1.32, 2.0],
            [1.22, 15.6],
          ]
        : [
            [1.42, 1.55],
            [1.44, 1.6],
            [1.4, 1.84],
            [1.33, 1.9],
            [1.3, 8.55],
            [1.37, 8.6],
            [1.37, 8.68],
            [1.28, 8.74],
            [1.22, 15.6],
          ],
    ),
    n,
    C.minaret,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows(
      detail === 1
        ? [
            [1.22, 15.6],
            [1.4, 16.3],
            [1.78, 17.0],
            [1.78, 17.25],
          ]
        : [
            [1.22, 15.6],
            [1.3, 15.66],
            [1.28, 15.78],
            [1.34, 16.0],
            [1.45, 16.4],
            [1.74, 16.85],
            [1.8, 16.95],
            [1.8, 17.1],
            [1.74, 17.14],
            [1.74, 17.24],
          ],
    ),
    n,
    C.minaret,
    o,
  );
  if (detail === 1) {
    lathe(
      out,
      W,
      at,
      rows([
        [1.78, 17.25],
        [1.78, 17.8],
        [1.12, 17.8],
        [1.08, 19.95],
      ]),
      n,
      C.minaret,
      o,
    );
    for (let k = 0; k < 8; k += 1)
      face(
        out,
        'opening',
        look(at, k * 2 * EIGHTH, 1.1 * Math.cos(EIGHTH)),
        0.05,
        -0.26,
        0.26,
        18,
        19.6,
        C.field,
      );
  } else {
    // Balcony with a railing, open lantern on eight posts
    lathe(
      out,
      W,
      at,
      rows([
        [1.74, 17.24],
        [0, 17.26],
      ]),
      8,
      C.minaret,
      o,
    );
    const r = 1.68;
    for (let k = 0; k < 8; k++) {
      const F = look(at, k * 2 * EIGHTH, r * Math.cos(EIGHTH));
      const w = r * Math.sin(EIGHTH);
      const p = facade(
        [at[0] + r * Math.sin((2 * k + 1) * EIGHTH), at[1] + r * Math.cos((2 * k + 1) * EIGHTH)],
        [1, 0],
      );
      fbox(out, W, p, -0.06, 0.06, 17.24, 17.9, -0.06, 0.06, C.minaret);
      slab(out, W, F, -0.03, 0.03, box4(-w + 0.06, w - 0.06, 17.7, 17.78), C.minaret, [], {
        back: true,
      });
      slab(
        out,
        W,
        F,
        -0.02,
        0.02,
        box4(-w + 0.06, w - 0.06, 17.25, detail === 3 ? 17.56 : 17.7),
        C.minaret,
        detail === 3
          ? [-0.36, -0.12, 0.12, 0.36].map((u) => box4(u - 0.07, u + 0.07, 17.32, 17.5))
          : [],
        { back: true },
      );
      // Lantern: arched wall panels between the corners
      const G = look(at, k * 2 * EIGHTH, 1.1 * Math.cos(EIGHTH));
      const g = 1.1 * Math.sin(EIGHTH);
      const field = [
        [-g, 17.25],
        [-0.27, 17.25],
        ...arch(0, 0.27, 19.0, 19.45, detail === 3 ? 4 : 2),
        [0.27, 17.25],
        [g, 17.25],
        [g, 19.95],
        [-g, 19.95],
      ];
      slab(out, W, G, -0.14, 0, field, C.white, [], { back: true });
      if (detail === 3)
        for (const e of [-1, 1])
          face(out, 'tile', G, 0.03, ...side(e, 0.3, 0.37), 17.5, 19.6, C.deep);
    }
  }
  // Canopy, drum and ribbed dome
  lathe(
    out,
    W,
    at,
    rows(
      detail === 1
        ? [
            [1.05, 19.9],
            [2.05, 19.92],
            [1.15, 20.5],
          ]
        : [
            [1.0, 20.05],
            [2.0, 19.86],
            [2.05, 19.88],
            [2.04, 19.98],
            [1.2, 20.42],
          ],
    ),
    8,
    C.canopy,
    o,
  );
  lathe(
    out,
    W,
    at,
    rows(
      detail === 1
        ? [
            [1.15, 20.45],
            [1.1, 21.1],
          ]
        : [
            [1.2, 20.42],
            [1.2, 20.55],
            [1.12, 20.6],
            [1.12, 20.95],
            [1.2, 21.0],
            [1.18, 21.1],
            [1.1, 21.12],
          ],
    ),
    8,
    C.minaret,
    o,
  );
  const dome = [
    [1.12, 21.1],
    [1.27, 21.35],
    [1.28, 21.6],
    [1.16, 21.95],
    [0.88, 22.25],
    [0.5, 22.46],
    [0.2, 22.6],
  ];
  const list =
    detail === 1
      ? [
          [1.12, 21.1],
          [1.28, 21.5],
          [0.95, 22.2],
          [0.15, 22.62],
        ]
      : dome;
  const m = [0, 8, 16, 32][detail];
  for (let j = 0; j + 1 < list.length; j++)
    for (let i = 0; i < m; i++) {
      const p = (jj, ii) => {
        const [r, y] = list[jj];
        const a = (ii / m) * Math.PI * 2;
        const q = r * (detail === 3 && ii % 2 ? 0.95 : 1);
        return [at[0] + q * Math.sin(a), y, at[1] + q * Math.cos(a)];
      };
      quad4(out, 'dome', p(j, i), p(j, i + 1), p(j + 1, i + 1), p(j + 1, i), C.minaret);
    }
  lathe(
    out,
    'opening',
    at,
    rows(
      detail === 1
        ? [
            [0.15, 22.6],
            [0.05, 23.6],
          ]
        : [
            [0.2, 22.6],
            [0.08, 22.7],
            [0.14, 22.82],
            [0.05, 22.94],
            [0.1, 23.04],
            [0.03, 23.14],
            [0.03, 23.5],
            [0, 23.7],
          ],
    ),
    detail === 1 ? 4 : 6,
    C.pane,
    { capTop: false },
  );
}

/** Radius of the great dome at a height, from the photographs. */
const domeR = (y) => 5.28 * Math.sqrt(Math.max(0, 1 - ((y - 11.3) / (y > 11.3 ? 5.3 : 7)) ** 2));
function dome(out, detail) {
  const O = [0, DOME_Z];
  const n = [12, 20, 40, 72][detail];
  const o = { capTop: false };
  const base = detail ? ROOF : 8.7;
  lathe(
    out,
    'plaster',
    O,
    rows([
      [6.1, base],
      [6.05, 9.2],
      [domeR(9.2), 9.25],
    ]),
    8,
    C.rear,
    { rotation: EIGHTH, capTop: false },
  );
  const ys = [
    [9.2, 11.3, 13.8, 15.7, 16.59],
    [9.2, 11.3, 13, 14.5, 15.7, 16.4, 16.59],
    [9.2, 10.3, 11.3, 12.3, 13.3, 14.2, 15.0, 15.65, 16.1, 16.4, 16.58],
    [
      9.2, 9.9, 10.6, 11.3, 12, 12.7, 13.35, 13.95, 14.5, 14.98, 15.4, 15.77, 16.08, 16.32, 16.49,
      16.58,
    ],
  ][detail];
  lathe(out, 'dome', O, rows(ys.map((y) => [domeR(y), y])), n, C.dome, o);
  if (detail < 2) {
    lathe(
      out,
      'tile',
      O,
      rows([
        [1.6, 16.4],
        [0.75, 17.3],
        [0.25, 18.5],
      ]),
      detail ? 8 : 5,
      C.lotus,
      o,
    );
    lathe(
      out,
      'opening',
      O,
      rows([
        [0.2, 18.5],
        [0.2, 19.6],
        [0, 21],
      ]),
      4,
      C.gilt,
      o,
    );
    return;
  }
  // Lotus leaves under a ribbed cone
  const m = detail === 3 ? 24 : 12;
  const cone = [
    [1.3, 16.45],
    [0.95, 16.95],
    [0.72, 17.4],
    [0.5, 17.9],
    [0.3, 18.4],
    [0.2, 18.5],
  ];
  for (let j = 0; j + 1 < cone.length; j++)
    for (let i = 0; i < m; i++) {
      const p = (jj, ii) => {
        const a = (ii / m) * Math.PI * 2;
        return [O[0] + cone[jj][0] * Math.sin(a), cone[jj][1], O[1] + cone[jj][0] * Math.cos(a)];
      };
      quad4(
        out,
        'tile',
        p(j, i),
        p(j, i + 1),
        p(j + 1, i + 1),
        p(j + 1, i),
        i % 2 ? C.lotusPale : C.lotus,
      );
    }
  const leaves = 16;
  for (let i = 0; i < leaves; i++) {
    const a = ((i + 0.5) / leaves) * Math.PI * 2;
    const p = (r, y, w) => [
      O[0] + r * Math.sin(a) + w * Math.cos(a),
      y,
      O[1] + r * Math.cos(a) - w * Math.sin(a),
    ];
    const g = [
      p(0.95, 16.92, -0.18),
      p(1.45, 16.62, -0.27),
      p(2.05, 16.52, 0),
      p(1.45, 16.62, 0.27),
      p(0.95, 16.92, 0.18),
    ];
    for (const [x, y, z] of [
      [0, 1, 3],
      [0, 3, 4],
      [1, 2, 3],
    ]) {
      tri(out, 'tile', g[x], g[y], g[z], C.lotus);
      tri(out, 'tile', g[x], g[z], g[y], C.lotus);
    }
  }
  const profile = [[0.2, 18.5]];
  for (const [y, r] of [
    [18.75, 0.22],
    [19.2, 0.2],
    [19.62, 0.17],
    [20.0, 0.14],
    [20.34, 0.11],
  ])
    profile.push([0.07, y - r * 0.9], [r, y - r * 0.3], [r, y + r * 0.3], [0.07, y + r * 0.9]);
  profile.push([0.04, 20.5], [0, 20.98]);
  lathe(out, 'opening', O, rows(profile), detail === 3 ? 10 : 6, C.gilt, o);
}

/** Low domes over the six side rooms, hidden behind the battlements from the court. */
function wingDomes(out, detail) {
  const n = [6, 10, 16, 28][detail];
  const base = detail ? ROOF : 8.7;
  const list =
    detail < 2
      ? [
          [2.9, base],
          [2.4, 9.35],
          [0, 10.1],
        ]
      : [
          [3.0, base],
          [2.97, 8.4],
          [2.8, 8.85],
          [2.4, 9.35],
          [1.75, 9.75],
          [0.9, 10.02],
          [0, 10.1],
        ];
  for (const s of [-1, 1])
    for (const u of BAYS)
      lathe(out, 'dome', [s * u, -7.3], rows(list), n, C.dome, { capTop: false });
}

/** White stair of the outdoor pulpit in front of the north pier. */
function pulpit(out, detail) {
  const [x0, x1, z0, z1, top] = [3.25, 4.65, MID.front, 1.65, 1.48];
  const F = facade([0, 0], [1, 0]);
  const n = 6;
  const tread = 0.29;
  if (detail < 2) {
    fbox(out, 'plinth', F, x0, x1, FOOT, top, z0, z1, C.white);
    const S = facade([x1, 0], [0, -1]);
    slab(
      out,
      'plinth',
      S,
      x0 - x1,
      0,
      [
        [-(z1 + 5 * tread), 0],
        [-z1, 0],
        [-z1, top],
      ],
      C.white,
      [],
      { back: true },
    );
    return;
  }
  const outline = [
    [-z0, FOOT],
    [-z0, top],
    [-z1, top],
  ];
  for (let i = 1; i < n; i++)
    outline.push(
      [-(z1 + (i - 1) * tread), top - (i * top) / n],
      [-(z1 + i * tread), top - (i * top) / n],
    );
  outline.push([-(z1 + (n - 1) * tread), FOOT]);
  const S = facade([x1, 0], [0, -1]);
  slab(out, 'plinth', S, x0 - x1, 0, outline, C.white, [], { back: true });
}

function build(out, detail) {
  for (const s of [-1, 1]) {
    wing(out, s, detail);
    end(out, s, detail);
    turret(out, s, detail);
    minaret(out, s, detail);
  }
  rear(out, detail);
  crown(out, detail);
  middle(out, detail);
  dome(out, detail);
  wingDomes(out, detail);
  if (detail) pulpit(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
