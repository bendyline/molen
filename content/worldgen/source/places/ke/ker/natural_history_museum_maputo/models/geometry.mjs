/**
 * Natural History Museum of Maputo, in meters: +Y up from the garden path, +Z the front with the
 * entrance, +X to the left of someone who leaves it. The plan is OpenStreetMap way 256963593 made
 * symmetrical, with the square corners that photographs show; heights, windows and ornament are
 * read from open photographs (reference-rights/open-review.md).
 */
import {
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.92, metallic: 0 },
  step: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'window panes and doors',
    roughness: 0.42,
    metallic: 0.05,
  },
};

const WALL = rgb('dedad0');
const TRIM = rgb('e9e5db');
const ROPE = rgb('cbc6ba');
const SHADE = rgb('a7a397');
const PLINTH = rgb('bdb8ac');
const ROOF = rgb('a9a59b');
const GLASS = rgb('4a565c');
const DOOR = rgb('43302a');
const BAR = rgb('dfe0dc');
const LETTER = rgb('45423d');
const RED = rgb('9c3a32');

const FOOT = -3; // the foundation reaches below the uneven open terrain
const FRONT = 20;
const HALF = 7;
const SILL = 1.05; // floor behind the entrance steps
const STRING = 6.1; // rope band between the storeys
const CORNICE = 11.35;
const LOW = 12.4; // coping of the wings
const HIGH = 13.1; // coping over the side bays of the front

/** Main building behind the front block: two canted wings, long sides, a shallow rear block. */
const MAIN = [
  [-13.7, 10.5],
  [13.7, 10.5],
  [23.8, 5.8],
  [12.2, -17.8],
  [6.5, -17.8],
  [6.5, -21.3],
  [-6.5, -21.3],
  [-6.5, -17.8],
  [-12.2, -17.8],
  [-23.8, 5.8],
];
const BLOCK = [
  [-HALF, FRONT],
  [HALF, FRONT],
  [HALF, 10],
  [-HALF, 10],
];

/** Ring moved outward by d with mitred corners. */
function grow(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = wallFace(ring[(i + n - 1) % n], p).normal;
    const b = wallFace(p, ring[(i + 1) % n]).normal;
    const s = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * s, p[1] + (a[1] + b[1]) * s];
  });
}
const lift = (p, y) => [p[0], y, p[1]];

function flat(out, slot, rings, y, color) {
  const corners = rings.flat();
  const starts = rings.slice(1).map((_, i) => rings.slice(0, i + 1).flat().length);
  const ids = earcut(corners.flat(), starts);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [ids[i], ids[i + 1], ids[i + 2]].map((k) => corners[k]);
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
    tri(out, slot, lift(a, y), lift(up ? b : c, y), lift(up ? c : b, y), color);
  }
}

/** Walls, parapet and flat roof over a ring. */
function mass(out, ring, top, roof, detail) {
  const edge = outwardRing(ring);
  const inner = grow(edge, -0.4);
  for (let i = 0; i < edge.length; i++) {
    const k = (i + 1) % edge.length;
    const [a, b, c, d] = [edge[i], edge[k], inner[k], inner[i]];
    quad4(out, 'wall', lift(a, FOOT), lift(b, FOOT), lift(b, top), lift(a, top), WALL);
    if (!detail) continue;
    quad4(out, 'trim', lift(a, top), lift(b, top), lift(c, top), lift(d, top), TRIM);
    quad4(out, 'wall', lift(c, roof), lift(d, roof), lift(d, top), lift(c, top), WALL);
  }
  flat(out, 'roof', [detail ? inner : edge], detail ? roof : top, ROOF);
}

/** A band around a ring, proud of the walls. */
function band(out, ring, y0, y1, proud, color) {
  const edge = outwardRing(ring);
  const outer = grow(edge, proud);
  for (let i = 0; i < edge.length; i++) {
    const k = (i + 1) % edge.length;
    const [a, b, c, d] = [outer[i], outer[k], edge[k], edge[i]];
    quad4(out, 'trim', lift(a, y0), lift(b, y0), lift(b, y1), lift(a, y1), color);
    quad4(out, 'trim', lift(a, y1), lift(b, y1), lift(c, y1), lift(d, y1), color);
    quad4(out, 'trim', lift(d, y0), lift(c, y0), lift(b, y0), lift(a, y0), color);
  }
}

/** Row of small fleurons on a coping. */
function cresting(out, F, u0, u1, y, detail) {
  if (detail < 2) {
    if (!detail) return;
    const count = Math.max(2, Math.round((u1 - u0) / 1.9));
    const w = (u1 - u0) / count;
    for (let i = 0; i < count; i++) {
      const [a, b, c] = [
        F.P(u0 + i * w, y, -0.2),
        F.P(u0 + (i + 1) * w, y, -0.2),
        F.P(u0 + (i + 0.5) * w, y + 0.5, -0.2),
      ];
      tri(out, 'trim', a, b, c, TRIM);
      tri(out, 'trim', b, a, c, TRIM);
    }
    return;
  }
  const count = Math.round((u1 - u0) / 0.48);
  const step = (u1 - u0) / count;
  for (let i = 0; i < count; i++) {
    const u = u0 + (i + 0.5) * step;
    const ring = [
      [u - 0.09, y],
      [u + 0.09, y],
      [u + 0.17, y + 0.27],
      [u, y + 0.54],
      [u - 0.17, y + 0.27],
    ].map(([a, b]) => F.P(a, b, -0.18));
    fan(out, 'trim', ring, TRIM);
    fan(out, 'trim', ring.toReversed(), TRIM);
  }
}

/** Pierced quatrefoil band of the parapets toward the front, drawn as dark lozenges. */
function pierced(out, F, u0, u1, y, detail) {
  if (detail < 2) return;
  const count = Math.round((u1 - u0) / 0.5);
  const step = (u1 - u0) / count;
  for (let i = 0; i < count; i++) {
    const u = u0 + (i + 0.5) * step;
    quad4(
      out,
      'glass',
      F.P(u, y - 0.19, 0.05),
      F.P(u + 0.19, y, 0.05),
      F.P(u, y + 0.19, 0.05),
      F.P(u - 0.19, y, 0.05),
      SHADE,
    );
  }
}

/** Eight-sided corner shaft: thick below, crowned at each storey, ending in a cone and cross. */
function turret(out, [x, z], tip, detail, coping, round = 8) {
  const shaft = tip - 1.6;
  const rows =
    detail > 1
      ? [
          [0.62, FOOT],
          [0.62, 0.8],
          [0.5, 0.95],
          [0.5, STRING - 0.05],
          [0.62, STRING + 0.1],
          [0.62, STRING + 0.55],
          [0.47, STRING + 0.65],
          [0.55, STRING + 1.35],
          [0.44, STRING + 1.4],
          [0.44, CORNICE - 1.0],
          [0.58, CORNICE - 0.35],
          [0.58, CORNICE - 0.1],
          [0.33, CORNICE + 0.45],
          [0.31, shaft - 0.2],
          [0.42, shaft],
          [0.24, shaft + 0.12],
          [0.05, shaft + 1.05],
        ]
      : detail
        ? [
            [0.52, FOOT],
            [0.52, STRING + 0.5],
            [0.44, STRING + 0.6],
            [0.5, CORNICE],
            [0.33, CORNICE + 0.4],
            [0.33, shaft],
            [0, tip - 0.4],
          ]
        : [
            [0.55, FOOT],
            [0.55, CORNICE],
            [0.33, coping],
            [0.33, shaft],
            [0, tip - 0.4],
          ];
  const sides = detail > 1 ? round : 4;
  const at = (r, i) => {
    const a = ((i + 0.5) / sides) * 2 * Math.PI;
    return [x + r * Math.cos(a), z - r * Math.sin(a)];
  };
  for (let k = 0; k + 1 < rows.length; k++) {
    const [[r0, y0], [r1, y1]] = [rows[k], rows[k + 1]];
    for (let i = 0; i < sides; i++) {
      const [a, b] = [lift(at(r0, i), y0), lift(at(r0, i + 1), y0)];
      if (r1) quad4(out, 'trim', a, b, lift(at(r1, i + 1), y1), lift(at(r1, i), y1), TRIM);
      else tri(out, 'trim', a, b, [x, y1, z], TRIM);
    }
  }
  if (detail < 2) return;
  const y = shaft + 1.05;
  tube(out, 'trim', [x, y - 0.02, z], [x, y + 0.2, z], 0.13, TRIM, 5);
  for (const [w, y0, y1] of [
    [0.04, y + 0.2, y + 0.58],
    [0.15, y + 0.33, y + 0.42],
  ])
    for (const s of [1, -1])
      quad4(
        out,
        'trim',
        [x - w * s, y0, z + 0.03 * s],
        [x + w * s, y0, z + 0.03 * s],
        [x + w * s, y1, z + 0.03 * s],
        [x - w * s, y1, z + 0.03 * s],
        TRIM,
      );
}

/** Raised molding along a path of [u, y] on the wall, `w` wide to the outside. */
function molding(out, F, path, w, d, color) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [p, q] = [path[i], path[i + 1]];
    const side = (k) => {
      const a = path[Math.max(0, k - 1)];
      const b = path[Math.min(path.length - 1, k + 1)];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [path[k][0] - ((b[1] - a[1]) / len) * w, path[k][1] + ((b[0] - a[0]) / len) * w];
    };
    const [r, s] = [side(i + 1), side(i)];
    const at = (v, depth) => F.P(v[0], v[1], depth);
    quad4(out, 'trim', at(p, d), at(q, d), at(r, d), at(s, d), color);
    quad4(out, 'trim', at(s, d), at(r, d), at(r, 0), at(s, 0), color);
    quad4(out, 'trim', at(p, 0), at(q, 0), at(q, d), at(p, d), ROPE);
  }
}

/** Slim twisted column beside a window, with a pointed finial and a hanging knob. */
function column(out, F, u, y0, y1) {
  const d = 0.14;
  tube(out, 'trim', F.P(u, y0, d), F.P(u, y1, d), 0.1, ROPE, 5);
  const ring = (r, y) =>
    [
      [-r, 0],
      [0, r],
      [r, 0],
    ].map(([a, b]) => F.P(u + a, y, d + b));
  const spike = (r, y, tip) => {
    const [a, b, c] = ring(r, y);
    const t = F.P(u, tip, d - 0.03);
    const [p, q] = tip > y ? [a, b] : [b, a];
    const [s, w] = tip > y ? [b, c] : [c, b];
    tri(out, 'trim', p, q, t, TRIM);
    tri(out, 'trim', s, w, t, TRIM);
  };
  spike(0.17, y1, y1 + 0.75);
  spike(0.17, y0, y0 - 0.35);
}

/** Bud over the top of an arch. */
function bud(out, F, u, y, size) {
  const [l, r, b, t, m] = [
    F.P(u - size * 0.36, y + size * 0.45, 0.03),
    F.P(u + size * 0.36, y + size * 0.45, 0.03),
    F.P(u, y, 0.05),
    F.P(u, y + size, 0.05),
    F.P(u, y + size * 0.45, 0.22),
  ];
  for (const [p, q] of [
    [b, r],
    [r, t],
    [t, l],
    [l, b],
  ])
    tri(out, 'trim', p, q, m, TRIM);
}

const curve = (u, half, spring, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / steps);
    return [u + half * Math.cos(a), spring + half * Math.sin(a)];
  });

/** Round-arched lights side by side under one row of moldings. */
function windowGroup(out, F, u, sill, height, widths, gap, detail, shape = {}) {
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  let at = u - total / 2;
  const steps = detail > 1 ? 8 : 4;
  const lights = widths.map((w) => {
    const mid = at + w / 2;
    at += w + gap;
    return { mid, half: w / 2 };
  });
  for (const { mid, half } of lights) {
    const spring = sill + height - half;
    const face = (grown, d, slot, color) => {
      const arch = curve(mid, half + grown, spring, steps).toReversed();
      const low = sill - (grown ? 0.1 : 0);
      fan(
        out,
        slot,
        [
          [mid - half - grown, low],
          [mid + half + grown, low],
          ...arch.slice(0, -1),
          arch.at(-1),
        ].map(([a, b]) => F.P(a, b, d)),
        color,
      );
    };
    if (!detail) {
      quad4(
        out,
        'glass',
        F.P(mid - half, sill, 0.06),
        F.P(mid + half, sill, 0.06),
        F.P(mid + half, sill + height - half * 0.4, 0.06),
        F.P(mid - half, sill + height - half * 0.4, 0.06),
        GLASS,
      );
      continue;
    }
    if (detail < 2) {
      face(0.26, 0.05, 'trim', TRIM);
      face(0, 0.1, 'glass', GLASS);
      continue;
    }
    face(0, 0.04, 'glass', GLASS);
    // White casements: middle post, transom and one glazing bar.
    const bar = (u0, u1, y0, y1, d) =>
      quad4(out, 'glass', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), BAR);
    bar(mid - 0.05, mid + 0.05, sill, spring, 0.09);
    bar(mid - half, mid + half, spring - 0.05, spring + 0.07, 0.12);
    for (const t of [0.33, 0.67])
      bar(
        mid - half,
        mid + half,
        sill + (spring - sill) * t - 0.025,
        sill + (spring - sill) * t + 0.025,
        0.075,
      );
    if (half > 0.4)
      for (const s of [-1, 1])
        bar(
          mid + s * half * 0.5 - 0.02,
          mid + s * half * 0.5 + 0.02,
          sill,
          spring + half * 0.75,
          0.075,
        );
    const inside = shape.narrow ? 0.03 : 0.05;
    const jamb = [
      [mid - half - inside, sill],
      ...curve(mid, half + inside, spring, steps),
      [mid + half + inside, sill],
    ];
    const wide = Math.min(gap ? gap / 2 - inside : 1, 0.2);
    molding(out, F, jamb, wide, 0.14, SHADE);
    if (!gap)
      molding(
        out,
        F,
        [
          [mid - half - 0.25, sill],
          ...curve(mid, half + 0.25, spring, steps),
          [mid + half + 0.25, sill],
        ],
        0.2,
        0.24,
        TRIM,
      );
    else molding(out, F, curve(mid, half + gap / 2, spring, steps), 0.14, 0.24, TRIM);
    bud(out, F, mid, spring + half + (gap ? 0.3 : 0.42), 0.75);
  }
  if (!detail) return;
  const edge = total / 2 + (gap ? 0.42 : 0.62);
  fbox(out, 'trim', F, u - edge - 0.1, u + edge + 0.1, sill - 0.26, sill - 0.08, 0, 0.26, TRIM, {
    bottom: true,
  });
  if (detail < 2) return;
  const spring = sill + height - Math.max(...widths) / 2;
  for (const s of [-1, 1]) column(out, F, u + s * edge, sill - 0.26, spring + 0.55);
}

/** Both storeys of one window axis. */
function axis(out, F, u, triple, detail) {
  for (const [sill, height] of [
    [2.0, 2.45],
    [7.3, 2.45],
  ])
    if (triple) windowGroup(out, F, u, sill, height, [0.95, 0.95, 0.95], 0.4, detail);
    else windowGroup(out, F, u, sill, height, [1.3], 0, detail);
}

/** The entrance with its cusped arch, columns and red steps. */
function portal(out, F, detail) {
  const mid = F.length / 2;
  const [half, spring] = [0.82, SILL + 2.85];
  const steps = detail > 1 ? 10 : 6;
  const arch = curve(mid, half, spring, steps).toReversed();
  fan(
    out,
    'glass',
    [[mid - half, SILL], [mid + half, SILL], ...arch].map(([a, b]) => F.P(a, b, 0.05)),
    DOOR,
  );
  const outline = (g) => [
    [mid - half - g, SILL],
    ...curve(mid, half + g, spring, steps),
    [mid + half + g, SILL],
  ];
  molding(out, F, outline(0), detail > 1 ? 0.28 : 0.55, 0.16, SHADE);
  if (detail < 2) return;
  molding(out, F, outline(0.28), 0.3, 0.3, TRIM);
  // Cusps of the tracery in the arch head.
  const cusps = 7;
  for (let i = 0; i < cusps; i++) {
    const [a, m, b] = [i, i + 0.5, i + 1].map((v) => Math.PI * (1 - v / cusps));
    const on = (t, r) => F.P(mid + r * Math.cos(t), spring + r * Math.sin(t), 0.1);
    tri(out, 'trim', on(b, half), on(a, half), on(m, half * 0.62), TRIM);
  }
  quad4(
    out,
    'glass',
    F.P(mid - half, spring - 0.12, 0.09),
    F.P(mid + half, spring - 0.12, 0.09),
    F.P(mid + half, spring + 0.02, 0.09),
    F.P(mid - half, spring + 0.02, 0.09),
    RED,
  );
  bud(out, F, mid, spring + half + 0.6, 0.85);
  for (const s of [-1, 1]) column(out, F, mid + s * 1.72, SILL, 5.0);
}

function entranceSteps(out, detail) {
  const count = detail > 1 ? 6 : detail ? 2 : 1;
  const F = wallFace([-HALF, FRONT], [HALF, FRONT]);
  const rise = SILL / count;
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const half = 3.85 - 1.7 * t;
    const out0 = 2.9 - 1.9 * t;
    fbox(
      out,
      'step',
      F,
      HALF - half,
      HALF + half,
      i ? i * rise : FOOT,
      (i + 1) * rise,
      0,
      out0,
      RED,
    );
  }
}

/** The balcony and the triple window with a round light over the entrance. */
function centerBay(out, F, detail) {
  const mid = F.length / 2;
  fbox(out, 'trim', F, mid - 2.55, mid + 2.55, 6.45, 6.72, 0, 1.25, TRIM, { bottom: true });
  fbox(out, 'trim', F, mid - 2.4, mid + 2.4, 6.72, 7.72, 0.98, 1.14, TRIM);
  for (const s of [-1, 1]) {
    const [a, b] = [mid + s * 2.4, mid + s * 2.24].sort((p, q) => p - q);
    fbox(out, 'trim', F, a, b, 6.72, 7.72, 0, 0.98, TRIM);
  }
  windowGroup(out, F, mid, 7.35, 1.95, [0.6, 1.2, 0.6], 0.42, detail, { narrow: true });
  if (detail < 2) return;
  const front = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 1.14) };
  pierced(out, front, mid - 2.2, mid + 2.2, 7.2, 2);
  for (const u of [-2.2, -0.75, 0.75, 2.2])
    fbox(
      out,
      'trim',
      F,
      mid + u - 0.13,
      mid + u + 0.13,
      5.9,
      6.45,
      0,
      0.8 - Math.abs(u) * 0.05,
      ROPE,
      {
        bottom: true,
      },
    );
  // Round light in its raised hood.
  const disc = (r, d, slot, color) =>
    fan(
      out,
      slot,
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 2 * Math.PI;
        return F.P(mid + r * Math.cos(a), 9.86 + r * Math.sin(a), d);
      }),
      color,
    );
  disc(0.62, 0.28, 'trim', TRIM);
  disc(0.32, 0.33, 'glass', GLASS);
  bud(out, F, mid, 10.45, 0.7);
}

/** Name of the museum as dark strokes. */
function lettering(out, F) {
  const words = [5, 2, 8, 7];
  const unit = 5.0 / (words.reduce((a, b) => a + b, 0) + 3);
  let u = F.length / 2 - 2.5;
  for (const word of words) {
    for (let i = 0; i < word; i++, u += unit)
      for (const [a, b, y0, y1] of [
        [0.02, 0.07, 12.56, 12.86],
        [0.12, 0.17, 12.56, 12.86],
        [0.02, 0.17, i % 2 ? 12.56 : 12.82, i % 2 ? 12.61 : 12.87],
      ])
        quad4(
          out,
          'glass',
          F.P(u + a, y0, 0.06),
          F.P(u + b, y0, 0.06),
          F.P(u + b, y1, 0.06),
          F.P(u + a, y1, 0.06),
          LETTER,
        );
    u += unit;
  }
}

function build(out, detail) {
  mass(out, MAIN, LOW, LOW - 0.9, detail);
  mass(out, BLOCK, HIGH, HIGH - 0.9, detail);
  entranceSteps(out, detail);
  if (detail)
    for (const ring of [MAIN, BLOCK]) {
      band(out, ring, 0.55, 0.8, 0.12, PLINTH);
      band(out, ring, STRING, STRING + 0.12, 0.14, ROPE);
      if (detail > 1) {
        band(out, ring, STRING + 0.42, STRING + 0.56, 0.16, ROPE);
        band(out, ring, CORNICE, CORNICE + 0.12, 0.12, ROPE);
      }
      band(out, ring, CORNICE + 0.4, CORNICE + 0.6, 0.2, TRIM);
    }

  // The front: middle bay with a higher screen, two side bays, four shafts.
  const F = wallFace([-HALF, FRONT], [HALF, FRONT]);
  const top = 14.35;
  fbox(out, 'wall', F, HALF - 2.75, HALF + 2.75, detail ? 11.95 : FOOT, top, -0.4, 0.06, WALL);
  if (detail) {
    fbox(out, 'trim', F, HALF - 2.7, HALF + 2.7, 13.45, 13.6, 0.06, 0.22, TRIM, { bottom: true });
    fbox(out, 'trim', F, HALF - 2.7, HALF + 2.7, 14.2, top + 0.03, -0.4, 0.18, TRIM, {
      bottom: true,
    });
  }
  cresting(out, F, HALF - 2.6, HALF + 2.6, top, detail);
  for (const [a, b] of [
    [0.7, HALF - 3.2],
    [HALF + 3.2, 2 * HALF - 0.7],
  ]) {
    cresting(out, F, a, b, HIGH, detail);
    pierced(out, F, a, b, 12.62, detail);
  }
  const middle = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.06) };
  pierced(out, middle, HALF - 2.5, HALF + 2.5, 13.9, detail);
  if (detail > 1) {
    lettering(out, middle);
    for (let i = 0; i < 24; i++) {
      const u = HALF - 2.45 + ((i + 0.5) * 4.9) / 24;
      quad4(
        out,
        'glass',
        middle.P(u - 0.045, 13.02, 0.05),
        middle.P(u + 0.045, 13.02, 0.05),
        middle.P(u + 0.045, 13.3, 0.05),
        middle.P(u - 0.045, 13.3, 0.05),
        SHADE,
      );
    }
  }
  for (const s of [-1, 1]) {
    axis(out, F, HALF + s * 4.87, false, detail);
    turret(out, [s * 2.95, FRONT + 0.12], 17.8, detail, HIGH);
    turret(out, [s * (HALF - 0.4), FRONT + 0.12], 16.4, detail, HIGH);
    turret(out, [s * (HALF + 0.12), FRONT - 0.95], 16.4, detail, HIGH);
  }
  if (detail) {
    portal(out, F, detail);
    centerBay(out, F, detail);
  } else {
    windowGroup(out, { ...F, P: (u, y, d) => F.P(u, y, d + 0.06) }, HALF, SILL, 3.7, [1.64], 0, 0);
    windowGroup(
      out,
      { ...F, P: (u, y, d) => F.P(u, y, d + 0.06) },
      HALF,
      7.35,
      2,
      [0.6, 1.2, 0.6],
      0.42,
      0,
    );
  }
  for (const [a, b] of [
    [BLOCK[1], BLOCK[2]],
    [BLOCK[3], BLOCK[0]],
  ]) {
    const G = wallFace(a, b);
    const [u0, u1] = a[0] > 0 ? [1.6, G.length - 0.6] : [0.6, G.length - 1.6];
    cresting(out, G, u0, u1, HIGH, detail);
    pierced(out, G, u0, u1, 12.62, detail);
  }

  // Wings beside the front, canted fronts, long sides and rear.
  for (const s of [-1, 1]) {
    const m = (p) => [p[0] * s, p[1]];
    const face = (p, q) => (s > 0 ? wallFace(p, q) : wallFace(m(q), m(p)));
    const place = (G, u) => (s > 0 ? u : G.length - u);
    const wing = face([HALF, 10.5], MAIN[1]);
    axis(out, wing, place(wing, 3.1), false, detail);
    cresting(out, wing, s > 0 ? 0.1 : 0.9, wing.length - (s > 0 ? 0.9 : 0.1), LOW, detail);
    pierced(out, wing, s > 0 ? 0.1 : 0.9, wing.length - (s > 0 ? 0.9 : 0.1), 11.98, detail);
    const cant = face(MAIN[1], MAIN[2]);
    for (const u of [3.6, 7.9]) axis(out, cant, place(cant, u), false, detail);
    cresting(out, cant, 0.9, cant.length - 0.9, LOW, detail);
    const long = face(MAIN[2], MAIN[3]);
    for (const [u, triple] of [
      [3.3, false],
      [9.6, true],
      [17, true],
      [23, false],
    ])
      axis(out, long, place(long, u), triple, detail);
    cresting(out, long, 0.9, long.length - 0.9, LOW, detail);
    const back = face(MAIN[3], MAIN[4]);
    axis(out, back, place(back, 2.9), false, detail && 1);
    cresting(out, back, 0.6, back.length - 0.1, LOW, detail && 1);
    const side = face(MAIN[4], MAIN[5]);
    cresting(out, side, 0.2, side.length - 0.3, LOW, detail && 1);
    // Shafts on the corners, one on each wall.
    const u1 = [wing.along, cant.along, long.along, back.along].map((v) => [v[0] * s, v[1] * s]);
    for (const [corner, before, after] of [
      [MAIN[1], u1[0], u1[1]],
      [MAIN[2], u1[1], u1[2]],
      [MAIN[3], u1[2], u1[3]],
    ]) {
      const c = m(corner);
      turret(out, [c[0] - before[0] * 0.45, c[1] - before[1] * 0.45], 15.7, detail, LOW, 6);
      turret(out, [c[0] + after[0] * 0.45, c[1] + after[1] * 0.45], 15.7, detail, LOW, 6);
    }
  }
  const rear = wallFace(MAIN[5], MAIN[6]);
  for (const u of [2.4, 6.5, 10.6]) axis(out, rear, u, false, detail && 1);
  cresting(out, rear, 0.3, rear.length - 0.3, LOW, detail && 1);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = buildStreet;
