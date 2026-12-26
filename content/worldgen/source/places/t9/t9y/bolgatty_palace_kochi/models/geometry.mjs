import {
  beam,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.76 },
  glass: { slot: 'window', localRef: 'palette:#39403c', roughness: 0.4 },
};
const C = {
  white: rgb('eceae2'),
  shade: rgb('b9bab4'),
  recess: rgb('8d918c'),
  stone: rgb('8c8c84'),
  tile: rgb('634d42'),
  tileDark: rgb('58453b'),
  mortar: rgb('b3aca0'),
  timber: rgb('6d4027'),
  timberDark: rgb('4a2c1d'),
  ochre: rgb('b58648'),
  glass: rgb('2c3330'),
  blind: rgb('66706a'),
};

// Plan from the mapped outline. Heights from one photograph of 2010 fitted over that plan, raised
// by a tenth so that the storeys are high enough to stand in; see reference-rights/open-review.md.
const FOOT = -2.2;
const FLOOR = 0.4;
const DECK = 3.85;
const EAVE = 5.95;
const RIDGE = 13;
const west = 6.35;
const east = -10.6;
const [north, south] = [-16.25, 13.15];
const inner = 4.2;
const gallery = [-12.1, 9];
const porch = { x0: -5.8, x1: 1.3, z: 10.35 };

function face(out, role, points, look, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const away = n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0;
  quad(out, role, away ? points.toReversed() : points, away ? n.map((v) => -v) : n, color);
}
function tri(out, role, points, look, color) {
  const n = normalFor(...points);
  const away = n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0;
  out.addTriangle(
    role,
    'palette:#ffffff',
    away ? points.toReversed() : points,
    away ? n.map((v) => -v) : n,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
/** A wall to draw on: `u` runs along x or z, `d` stands out from it. */
function plane(axis, at, way) {
  const point = (u, y, d) => (axis === 'x' ? [u, y, at + way * d] : [at + way * d, y, u]);
  return {
    look: axis === 'x' ? [0, 0, way] : [way, 0, 0],
    point,
    bar(out, role, [u0, u1], [y0, y1], [d0, d1], color) {
      const [p, q] = [point(u0, y0, d0), point(u1, y1, d1)];
      box(
        out,
        role,
        p.map((v, i) => Math.min(v, q[i])),
        p.map((v, i) => Math.max(v, q[i])),
        color,
      );
    },
  };
}
const evenly = (a, b, pitch) => {
  const count = Math.max(1, Math.round((b - a) / pitch));
  return Array.from({ length: count + 1 }, (_, i) => a + ((b - a) * i) / count);
};

/** The timber gallery: small panes below, sashes above, between posts. */
function sashes(out, detail, wall, u0, u1) {
  const rail = DECK + 0.95;
  const top = EAVE - 0.12;
  const pane = (y0, y1) =>
    face(
      out,
      'glass',
      [
        wall.point(u0, y0, 0.03),
        wall.point(u1, y0, 0.03),
        wall.point(u1, y1, 0.03),
        wall.point(u0, y1, 0.03),
      ],
      wall.look,
      C.glass,
    );
  if (detail === 0) {
    pane(rail, top);
    return;
  }
  pane(DECK + 0.2, top);
  const span = [u0, u1];
  wall.bar(out, 'timber', span, [DECK, DECK + 0.24], [0, 0.12], C.timber);
  wall.bar(out, 'timber', span, [rail - 0.07, rail + 0.07], [0, 0.13], C.timber);
  wall.bar(out, 'timber', span, [top - 0.06, top + 0.1], [0, 0.12], C.timber);
  const posts = evenly(u0, u1, detail === 1 ? 3 : 1.55);
  for (const u of posts)
    wall.bar(out, 'timber', [u - 0.08, u + 0.08], [DECK, top + 0.08], [0, 0.17], C.timber);
  if (detail < 2) return;
  for (let i = 1; i < posts.length; i++) {
    const [a, b] = [posts[i - 1], posts[i]];
    for (const u of evenly(a, b, 0.52).slice(1, -1))
      wall.bar(out, 'timber', [u - 0.04, u + 0.04], [rail, top], [0, 0.1], C.timber);
    for (const u of evenly(a, b, 0.39).slice(1, -1))
      wall.bar(out, 'timber', [u - 0.035, u + 0.035], [DECK + 0.2, rail], [0, 0.09], C.timber);
  }
  if (detail < 3) return;
  for (const y of [rail + 0.38, rail + 0.68])
    wall.bar(out, 'timber', span, [y - 0.018, y + 0.018], [0, 0.07], C.timberDark);
}
/** A glazed frame that hangs from the beam between two columns. */
function hanging(out, detail, wall, u0, u1) {
  const [low, high] = [2.05, DECK - 0.4];
  if (detail === 0) {
    wall.bar(out, 'timber', [u0, u1], [low, high], [-0.05, 0.05], C.timber);
    return;
  }
  wall.bar(out, 'glass', [u0 + 0.05, u1 - 0.05], [low + 0.05, high], [-0.02, 0.02], C.blind);
  for (const [y, half] of [
    [low + 0.1, 0.1],
    [high - 0.05, 0.05],
  ])
    wall.bar(out, 'timber', [u0, u1], [y - half, y + half], [-0.07, 0.07], C.timber);
  for (const u of [u0 + 0.06, u1 - 0.06])
    wall.bar(out, 'timber', [u - 0.06, u + 0.06], [low, high], [-0.08, 0.08], C.timber);
  if (detail < 2) return;
  for (const u of evenly(u0, u1, 0.44).slice(1, -1))
    wall.bar(out, 'timber', [u - 0.022, u + 0.022], [low + 0.1, high], [-0.05, 0.05], C.timber);
  for (const y of [low + 0.5, low + 0.86])
    wall.bar(out, 'timber', [u0, u1], [y - 0.022, y + 0.022], [-0.045, 0.045], C.timber);
}
/** An arched window with a fanlight, in a shallow blind arch. */
function archedWindow(out, detail, wall, u) {
  const half = 0.82;
  const [sill, spring] = [1.15, 2.45];
  const count = [2, 6, 10, 14][detail];
  const arc = (r, k, d) => {
    const a = Math.PI * (1 - k / count);
    return wall.point(u + Math.cos(a) * r, spring + Math.sin(a) * r, d);
  };
  face(
    out,
    'glass',
    [
      wall.point(u - half, sill, 0.04),
      wall.point(u + half, sill, 0.04),
      wall.point(u + half, spring, 0.04),
      wall.point(u - half, spring, 0.04),
    ],
    wall.look,
    C.glass,
  );
  for (let k = 0; k < count; k++) {
    tri(
      out,
      'glass',
      [wall.point(u, spring, 0.04), arc(half, k, 0.04), arc(half, k + 1, 0.04)],
      wall.look,
      C.glass,
    );
    if (detail === 0) continue;
    const ring = (r0, r1, d, role, color) =>
      face(
        out,
        role,
        [arc(r0, k, d), arc(r0, k + 1, d), arc(r1, k + 1, d), arc(r1, k, d)],
        wall.look,
        color,
      );
    ring(half - 0.1, half + 0.04, 0.09, 'timber', C.timber);
    if (detail > 1) ring(half + 0.33, half + 0.4, 0.035, 'plaster', C.shade);
  }
  if (detail === 0) return;
  for (const du of [-half, 0, half])
    wall.bar(out, 'timber', [u + du - 0.06, u + du + 0.06], [sill, spring], [0, 0.11], C.timber);
  for (const y of [sill, spring])
    wall.bar(
      out,
      'timber',
      [u - half - 0.06, u + half + 0.06],
      [y - 0.06, y + 0.06],
      [0, 0.12],
      C.timber,
    );
  if (detail < 2) return;
  for (const side of [-1, 1]) {
    const [a, b] = [side * (half + 0.33), side * (half + 0.4)].sort((p, q) => p - q);
    face(
      out,
      'plaster',
      [
        wall.point(u + a, 0.7, 0.035),
        wall.point(u + b, 0.7, 0.035),
        wall.point(u + b, spring, 0.035),
        wall.point(u + a, spring, 0.035),
      ],
      wall.look,
      C.shade,
    );
    wall.bar(
      out,
      'timber',
      [u + side * 0.41 - 0.02, u + side * 0.41 + 0.02],
      [sill, spring],
      [0, 0.085],
      C.timberDark,
    );
  }
  if (detail < 3) return;
  for (const k of [3, 5, 7, 9, 11]) {
    const a = Math.PI * (1 - k / 14);
    const tip = (r) => wall.point(u + Math.cos(a) * r, spring + Math.sin(a) * r, 0.065);
    beam(out, 'timber', tip(0.1), tip(half - 0.08), 0.035, 0.035, C.timberDark);
  }
  for (const y of [1.65, 2.1])
    wall.bar(out, 'timber', [u - half, u + half], [y - 0.018, y + 0.018], [0, 0.08], C.timberDark);
}
/** A thick white column of the plain Tuscan kind. */
function column(out, detail, x, z) {
  const sidesOf = [5, 8, 12, 18][detail];
  const top = DECK - 0.36;
  const rings =
    detail < 2
      ? [
          [FLOOR, 0.25],
          [top, 0.21],
        ]
      : [
          [FLOOR + 0.12, 0.26],
          [FLOOR + 0.24, 0.26],
          [FLOOR + 0.3, 0.245],
          [FLOOR + 1.1, 0.24],
          [top - 0.36, 0.2],
          [top - 0.33, 0.225],
          [top - 0.27, 0.225],
          [top - 0.24, 0.205],
          [top - 0.13, 0.25],
        ];
  const drawn = rings.map(([y, r]) => radialRing(y, r, r, sidesOf, [x, z]));
  for (let j = 1; j < drawn.length; j++)
    for (let i = 0; i < sidesOf; i++) {
      const k = (i + 1) % sidesOf;
      const [a, b, c, d] = [drawn[j - 1][i], drawn[j - 1][k], drawn[j][k], drawn[j][i]];
      face(
        out,
        'plaster',
        [a, b, c, d],
        [(a[0] + b[0]) / 2 - x, 0, (a[2] + b[2]) / 2 - z],
        C.white,
      );
    }
  if (detail < 2) return;
  box(out, 'plaster', [x - 0.262, FLOOR, z - 0.28], [x + 0.262, FLOOR + 0.12, z + 0.28], C.white);
  box(out, 'plaster', [x - 0.262, top - 0.13, z - 0.28], [x + 0.262, top, z + 0.28], C.white);
}

/** Steep tiled roof with small gables at the ridge ends, and the lower hipped roof of the bay. */
function roofs(out, detail) {
  const reach = 0.75;
  const [x0, x1, z0, z1] = [north - reach, south + reach, east - reach, west + reach];
  const mid = (z0 + z1) / 2;
  const low = EAVE - 0.05;
  const pitch = (RIDGE - low) / (z1 - mid);
  const step = 11.55;
  const run = (step - low) / pitch;
  const depth = (RIDGE - step) / pitch;
  const [a, b] = [x0 + run, x1 - run];
  const verge = 0.35;
  for (const [z, way] of [
    [z1, 1],
    [z0, -1],
  ]) {
    const look = [0, 1, way];
    const line = mid + way * depth;
    face(
      out,
      'clay',
      [
        [x0, low, z],
        [x1, low, z],
        [b, step, line],
        [a, step, line],
      ],
      look,
      C.tile,
    );
    face(
      out,
      'clay',
      [
        [a - verge, step, line],
        [b + verge, step, line],
        [b + verge, RIDGE, mid],
        [a - verge, RIDGE, mid],
      ],
      look,
      C.tile,
    );
  }
  for (const [x, peak, way] of [
    [x0, a, -1],
    [x1, b, 1],
  ]) {
    face(
      out,
      'clay',
      [
        [x, low, z0],
        [x, low, z1],
        [peak, step, mid + depth],
        [peak, step, mid - depth],
      ],
      [way, 1, 0],
      C.tileDark,
    );
    tri(
      out,
      'timber',
      [
        [peak - way * 0.02, step, mid - depth],
        [peak - way * 0.02, step, mid + depth],
        [peak - way * 0.02, RIDGE - 0.04, mid],
      ],
      [way, 0, 0],
      C.timberDark,
    );
    if (detail === 0) continue;
    // Pale mortar on the hips, dark boards on the small gable.
    for (const side of [-1, 1]) {
      beam(
        out,
        'clay',
        [x, low + 0.08, side < 0 ? z0 : z1],
        [peak, step + 0.08, mid + side * depth],
        0.24,
        0.14,
        C.mortar,
      );
      beam(
        out,
        'timber',
        [peak + way * (verge + 0.02), step - 0.1, mid + side * (depth + 0.1)],
        [peak + way * (verge + 0.02), RIDGE - 0.08, mid],
        0.08,
        0.24,
        C.timberDark,
      );
    }
  }
  box(
    out,
    'clay',
    [a - verge - 0.02, RIDGE - 0.12, mid - 0.16],
    [b + verge + 0.02, RIDGE + 0.12, mid + 0.16],
    C.tileDark,
  );
  // Eave boards and the soffit.
  const under = low - 0.2;
  box(
    out,
    'timber',
    [x0 + 0.05, under, z0 + 0.05],
    [x1 - 0.05, low - 0.01, z1 - 0.05],
    C.timberDark,
  );
  const bay = { x0: porch.x0 - 0.7, x1: porch.x1 + 0.7, z: porch.z + 0.75 };
  const crown = 8.55;
  const cx = (bay.x0 + bay.x1) / 2;
  const tip = [cx, crown, bay.z - 2.75];
  const into = (y) => z1 - (y - low) / pitch;
  for (const [x, way] of [
    [bay.x0, -1],
    [bay.x1, 1],
  ]) {
    face(
      out,
      'clay',
      [[x, low + 0.02, bay.z], [x, low + 0.02, into(low)], [cx, crown, into(crown) - 0.1], tip],
      [way, 1, 0],
      way < 0 ? C.tile : C.tileDark,
    );
    if (detail > 0)
      beam(
        out,
        'clay',
        [x, low + 0.1, bay.z],
        [tip[0], tip[1] + 0.06, tip[2]],
        0.26,
        0.18,
        C.mortar,
      );
  }
  tri(
    out,
    'clay',
    [[bay.x0, low + 0.02, bay.z], [bay.x1, low + 0.02, bay.z], tip],
    [0, 1, 1],
    C.tileDark,
  );
  if (detail > 0)
    beam(
      out,
      'clay',
      tip.map((v, i) => (i === 1 ? v + 0.04 : v)),
      [cx, crown + 0.04, into(crown)],
      0.26,
      0.2,
      C.mortar,
    );
  box(
    out,
    'timber',
    [bay.x0 + 0.05, under + 0.02, z1 - 0.06],
    [bay.x1 - 0.05, low, bay.z - 0.05],
    C.timberDark,
  );
}

function build(out, detail) {
  // Footing and plinth over the mapped outline.
  box(out, 'base', [north - 0.06, FOOT, east - 0.06], [south + 0.06, FLOOR, west + 0.06], C.stone);
  box(out, 'base', [porch.x0 - 0.1, FOOT, west], [porch.x1 + 0.1, FLOOR, porch.z + 0.1], C.stone);
  for (let i = 0; i < 3; i++)
    box(
      out,
      'base',
      [-3.9, FOOT + 0.3, porch.z],
      [-0.6, FLOOR - 0.13 * (i + 1), porch.z + 0.45 + i * 0.35],
      C.stone,
    );
  // White masonry: the block behind the galleries and a plain flank at either end.
  box(out, 'plaster', [north, FLOOR, east], [south, EAVE, inner], C.white);
  for (const [a, b] of [
    [north, gallery[0]],
    [gallery[1], south],
  ])
    box(out, 'plaster', [a, FLOOR, inner], [b, EAVE, west], C.white);
  const front = plane('x', west, 1);
  const back = plane('x', inner, 1);
  // Timber galleries on a painted beam, over the shaded ground-floor recess.
  const runs = [
    [gallery[0], porch.x0],
    [porch.x1, gallery[1]],
  ];
  for (const [a, b] of runs) {
    box(out, 'timber', [a, DECK, inner], [b, EAVE, west], C.timber);
    box(out, 'timber', [a, DECK - 0.36, west - 0.62], [b, DECK - 0.002, west + 0.03], C.ochre);
    sashes(out, detail, front, a, b);
    face(
      out,
      'plaster',
      [
        back.point(a, FLOOR, 0.03),
        back.point(b, FLOOR, 0.03),
        back.point(b, DECK, 0.03),
        back.point(a, DECK, 0.03),
      ],
      [0, 0, 1],
      C.recess,
    );
  }
  box(out, 'timber', [porch.x0, DECK, west], [porch.x1, EAVE, porch.z], C.timber);
  const [px0, px1, pz] = [porch.x0, porch.x1, porch.z];
  box(
    out,
    'timber',
    [px0 - 0.03, DECK - 0.36, pz - 0.62],
    [px1 + 0.03, DECK - 0.002, pz + 0.03],
    C.ochre,
  );
  for (const [a, b] of [
    [px0 - 0.03, px0 + 0.62],
    [px1 - 0.62, px1 + 0.03],
  ])
    box(out, 'timber', [a, DECK - 0.36, west + 0.03], [b, DECK - 0.002, pz - 0.62], C.ochre);
  sashes(out, detail, plane('x', pz, 1), px0, px1);
  sashes(out, detail, plane('z', px0, -1), west + 0.2, pz);
  sashes(out, detail, plane('z', px1, 1), west + 0.2, pz);
  // Paired columns along the galleries, clusters at the corners of the bay.
  const row = west - 0.3;
  const ends = runs.map(([a, b], i) => (i === 0 ? [a + 0.52, b - 0.12] : [a + 0.12, b - 0.52]));
  const pairs = ends.flatMap(([a, b]) => [a, (a + b) / 2, b]);
  for (const x of pairs) for (const dx of [-0.27, 0.27]) column(out, detail, x + dx, row);
  for (const [x, way] of [
    [px0 + 0.3, 1],
    [px1 - 0.3, -1],
  ]) {
    column(out, detail, x, pz - 0.3);
    column(out, detail, x + way * 0.6, pz - 0.3);
    column(out, detail, x, pz - 0.92);
    column(out, detail, x, (west + pz) / 2);
  }
  const line = plane('x', row, 1);
  for (const [a, b] of [
    [pairs[0] + 0.52, pairs[1] - 0.52],
    [pairs[1] + 0.52, pairs[2] - 0.52],
    [pairs[3] + 0.52, pairs[4] - 0.52],
    [pairs[4] + 0.52, pairs[5] - 0.52],
  ])
    hanging(out, detail, line, a, b);
  hanging(out, detail, plane('x', pz - 0.3, 1), px0 + 1.2, px1 - 1.2);
  for (const x of [px0 + 0.3, px1 - 0.3])
    for (const [a, b] of [
      [west + 0.1, (west + pz) / 2 - 0.3],
      [(west + pz) / 2 + 0.3, pz - 1.2],
    ])
      if (b - a > 0.5) hanging(out, detail, plane('z', x, 1), a, b);
  // Entrance under the bay: dark double door with side lights in the recessed wall.
  const center = (px0 + px1) / 2;
  back.bar(out, 'timber', [center - 1.9, center + 1.9], [FLOOR, 2.95], [0, 0.1], C.timber);
  for (const [a, b] of [
    [-1.75, -0.75],
    [-0.62, 0.62],
    [0.75, 1.75],
  ])
    back.bar(out, 'glass', [center + a, center + b], [FLOOR + 0.15, 2.8], [0.05, 0.15], C.glass);
  // Flanks and the other three sides: blind above a thin course, arched windows below.
  const walls = [
    [front, [north, gallery[0]], [(north + gallery[0]) / 2]],
    [front, [gallery[1], south], [(gallery[1] + south) / 2]],
    [plane('x', east, -1), [north, south], [-13.6, -9.2, -5, -1.55, 1.9, 6.1, 10.5]],
    [plane('z', north, -1), [east, west], [-7.4, -2.1, 3.2]],
    [plane('z', south, 1), [east, west], [-7.4, -2.1, 3.2]],
  ];
  for (const [wall, [a, b], windows] of walls) {
    if (detail > 0)
      wall.bar(out, 'plaster', [a, b], [DECK - 0.06, DECK + 0.06], [0, 0.07], C.white);
    for (const u of windows) archedWindow(out, detail, wall, u);
  }
  // The rear has no open photograph: plain timber windows light its upper floor.
  const rear = walls[2][0];
  for (const u of walls[2][2]) {
    rear.bar(out, 'timber', [u - 0.75, u + 0.75], [4.35, 5.55], [0, 0.08], C.timber);
    for (const side of [-1, 1])
      rear.bar(
        out,
        'glass',
        [u + side * 0.36 - 0.3, u + side * 0.36 + 0.3],
        [4.45, 5.45],
        [0.04, 0.12],
        C.glass,
      );
  }
  roofs(out, detail);
}
const grade = -0.6;
export const buildSkyline = outward((out) => build(out, 0), { grade });
export const buildDistrict = outward((out) => build(out, 1), { grade });
export const buildStreet = outward((out) => build(out, 2), { grade });
export const buildCloseup = outward((out) => build(out, 3), { grade });
