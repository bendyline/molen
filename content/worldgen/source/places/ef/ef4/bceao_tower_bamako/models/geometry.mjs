/** BCEAO tower, Bamako: a battered ochre tower of deep ribs under a horned crown, on the wide ribbed podium that OpenStreetMap maps. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  clay: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
};
const PIER = rgb('bd8d58'),
  RIB = rgb('cc9f68'),
  PANEL = rgb('b38350'),
  RECESS = rgb('6e4b31'),
  FLOOR = rgb('594433');
const GLASS = rgb('2c2f30'),
  BAND = rgb('73492f'),
  PODIUM = rgb('a87450'),
  PILASTER = rgb('c7996c'),
  ROOF = rgb('a08c74'),
  STEP = rgb('b8a88f');

/** Podium outline of way 91360356 in the model frame, corners rounded to right angles of the tower. */
const OUTLINE = [
  [-38.4, 45.6],
  [-37.6, 17.4],
  [-43.5, 16],
  [-46.4, 16],
  [-46.6, 2.8],
  [-40.7, 3.6],
  [-40.7, -26.2],
  [-37.1, -26.2],
  [-36.6, -48.2],
  [30, -48.2],
  [30, -45.8],
  [35.8, -45.8],
  [34.8, 14.2],
  [30.2, 14.8],
  [30.2, 18.8],
  [37.6, 19.2],
  [37.6, 47.6],
  [-1, 46.7],
];
const DECK = 12,
  CENTRE = 32.3,
  WALL = 68.6,
  CROWN = 71.9;
const slope = (y) => (Math.min(y, WALL) - DECK) / (WALL - DECK);
const halfX = (y) => 16.4 - 3 * slope(y);
const halfZ = (y) => 15.2 - 2.7 * slope(y);

/** The four sides: f runs from -1 to 1 along the wall, e metres out of it. */
const SIDES = [
  { n: [0, 0, 1], at: (f, y, e) => [f * halfX(y), y, CENTRE + halfZ(y) + e] },
  { n: [0, 0, -1], at: (f, y, e) => [f * halfX(y), y, CENTRE - halfZ(y) - e] },
  { n: [1, 0, 0], at: (f, y, e) => [halfX(y) + e, y, CENTRE + f * halfZ(y)] },
  { n: [-1, 0, 0], at: (f, y, e) => [-halfX(y) - e, y, CENTRE + f * halfZ(y)] },
];
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
const across = (s) => (s.n[0] ? [0, 0, 1] : [1, 0, 0]);
const minus = (v) => v.map((x) => -x);

/** Upright strip on one side of the tower, standing out from depth e0 to e1. */
function strip(
  out,
  slot,
  s,
  f0,
  f1,
  y0,
  y1,
  e0,
  e1,
  color,
  { left = true, right = true, top = true, under = false } = {},
) {
  face(
    out,
    slot,
    [s.at(f0, y0, e1), s.at(f1, y0, e1), s.at(f1, y1, e1), s.at(f0, y1, e1)],
    s.n,
    color,
  );
  if (left)
    face(
      out,
      slot,
      [s.at(f0, y0, e0), s.at(f0, y0, e1), s.at(f0, y1, e1), s.at(f0, y1, e0)],
      minus(across(s)),
      color,
    );
  if (right)
    face(
      out,
      slot,
      [s.at(f1, y0, e0), s.at(f1, y0, e1), s.at(f1, y1, e1), s.at(f1, y1, e0)],
      across(s),
      color,
    );
  if (top)
    face(
      out,
      slot,
      [s.at(f0, y1, e0), s.at(f1, y1, e0), s.at(f1, y1, e1), s.at(f0, y1, e1)],
      [0, 1, 0],
      color,
    );
  if (under)
    face(
      out,
      slot,
      [s.at(f0, y0, e0), s.at(f1, y0, e0), s.at(f1, y0, e1), s.at(f0, y0, e1)],
      [0, -1, 0],
      color,
    );
}
function block(out, slot, [x0, x1, z0, z1], y0, y1, color, top = true) {
  for (const [a, b, n] of [
    [
      [x0, z1],
      [x1, z1],
      [0, 0, 1],
    ],
    [
      [x1, z0],
      [x0, z0],
      [0, 0, -1],
    ],
    [
      [x1, z1],
      [x1, z0],
      [1, 0, 0],
    ],
    [
      [x0, z0],
      [x0, z1],
      [-1, 0, 0],
    ],
  ])
    face(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      n,
      color,
    );
  if (top)
    face(
      out,
      slot,
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      [0, 1, 0],
      color,
    );
}
/** A horn of the crown: a square spike that leans outward and ends in a point. */
function horn(out, x, z, y, h, lean, tier) {
  const [lx, lz] = lean,
    ring = (t, r) =>
      [
        [-r, -r],
        [r, -r],
        [r, r],
        [-r, r],
      ].map(([a, b]) => [x + lx * t * t + a, y + h * t, z + lz * t * t + b]);
  const tip = [x + lx, y + h, z + lz],
    low = ring(0, 0.62),
    mid = ring(0.5, 0.4),
    n = [
      [0, 0, -1],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if (tier) {
      face(out, 'trim', [low[i], low[j], mid[j], mid[i]], n[i], RIB);
      face(out, 'trim', [mid[i], mid[j], tip], n[i], RIB);
    } else face(out, 'trim', [low[i], low[j], tip], n[i], RIB);
  }
}

function shaft(out, tier) {
  for (const s of SIDES) {
    face(
      out,
      'glass',
      [
        s.at(-0.84, DECK, -1.7),
        s.at(0.84, DECK, -1.7),
        s.at(0.84, WALL, -1.7),
        s.at(-0.84, WALL, -1.7),
      ],
      s.n,
      GLASS,
    );
    for (const a of [-1, 1])
      strip(out, 'clay', s, a < 0 ? -1 : 0.77, a < 0 ? -0.77 : 1, DECK, WALL, -1.7, 0, PIER, {
        left: a > 0,
        right: a < 0,
        top: false,
      });
    const ribs = tier
      ? [-0.655, -0.43, -0.245, 0, 0.245, 0.43, 0.655]
      : [-0.62, -0.34, 0, 0.34, 0.62];
    const half = tier ? 0.047 : 0.075;
    for (const f of ribs) {
      const middle = Math.abs(f) < 0.5;
      strip(
        out,
        'trim',
        s,
        f - half,
        f + half,
        DECK,
        middle ? 62.6 : WALL,
        -1.7,
        Math.abs(f) > 0.4 && middle ? 0.25 : -0.25,
        RIB,
        { top: false },
      );
    }
    if (tier)
      for (const [a, b] of [
        [-0.77, -0.702],
        [0.702, 0.77],
      ])
        strip(out, 'clay', s, a, b, DECK, WALL, -1.7, -1.25, RECESS, {
          left: false,
          right: false,
          top: false,
        });
    // The middle bay closes in a plain panel with a small dark triangle and runs up through the parapet.
    strip(out, 'clay', s, -0.48, 0.48, 62.6, CROWN + 0.35, -1.7, 0.3, PANEL, { under: true });
    if (tier) {
      const y = 64.6;
      face(
        out,
        'glass',
        [s.at(-0.1, y, 0.36), s.at(0.1, y, 0.36), s.at(0, y + 2.3, 0.36)],
        s.n,
        GLASS,
      );
    }
    if (tier === 2)
      for (let i = 1; i < 16; i++) {
        const y = DECK + i * 3.4;
        if (y > 61) continue;
        face(
          out,
          'glass',
          [
            s.at(-0.7, y, -1.63),
            s.at(0.7, y, -1.63),
            s.at(0.7, y + 0.95, -1.63),
            s.at(-0.7, y + 0.95, -1.63),
          ],
          s.n,
          FLOOR,
        );
      }
  }
}

function crown(out, tier) {
  const hx = halfX(WALL),
    hz = halfZ(WALL),
    plan = (m) => [-hx + m, hx - m, CENTRE - hz + m, CENTRE + hz - m];
  const lid = (m, y, color) => {
    const [x0, x1, z0, z1] = plan(m);
    face(
      out,
      'roof',
      [
        [x0, y, z0],
        [x1, y, z0],
        [x1, y, z1],
        [x0, y, z1],
      ],
      [0, 1, 0],
      color,
    );
  };
  lid(0, WALL, ROOF);
  block(out, 'clay', plan(0.7), WALL, CROWN, BAND, false);
  lid(0.7, CROWN, ROOF);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x0 = sx * hx,
        z0 = CENTRE + sz * hz,
        b = (ax, az, w, d, y0, y1) => {
          const xs = [x0 - sx * ax, x0 - sx * (ax + w)].sort((p, q) => p - q),
            zs = [z0 - sz * az, z0 - sz * (az + d)].sort((p, q) => p - q);
          block(out, 'clay', [...xs, ...zs], y0, y1, PIER);
        };
      b(0.05, 0.05, 4.2, 4.2, WALL, 73.4);
      if (tier) {
        b(0.1, 0.1, 1.5, 1.5, 73.4, 74.6);
        b(2.7, 0.1, 1.5, 1.5, 73.4, 74.6);
        b(0.1, 2.7, 1.5, 1.5, 73.4, 74.6);
      }
      if (tier) {
        horn(out, x0 - sx * 6.1, z0 - sz * 0.8, CROWN - 0.05, 3.1, [0, sz * 0.35], tier);
        horn(out, x0 - sx * 0.8, z0 - sz * 5.9, CROWN - 0.05, 3.1, [sx * 0.35, 0], tier);
      }
    }
  const r = 4.7;
  block(out, 'clay', [-r, r, CENTRE - r, CENTRE + r], CROWN, 77.2, PANEL);
  if (tier)
    for (const [x, z, w, d] of [
      [0, r, 1.1, 0.35],
      [0, -r, 1.1, 0.35],
      [r, 0, 0.35, 1.1],
      [-r, 0, 0.35, 1.1],
    ])
      block(out, 'trim', [x - w, x + w, CENTRE + z - d, CENTRE + z + d], CROWN, 78.1, RIB);
  for (const [x, z] of tier
    ? [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-0.42, -1],
        [0.42, -1],
        [-0.42, 1],
        [0.42, 1],
        [-1, -0.42],
        [-1, 0.42],
        [1, -0.42],
        [1, 0.42],
      ]
    : [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
    horn(
      out,
      x * (r - 0.65),
      CENTRE + z * (r - 0.65),
      77.15,
      2.85,
      [Math.abs(x) === 1 ? x * 0.5 : 0, Math.abs(z) === 1 ? z * 0.5 : 0],
      tier,
    );
}

function podium(out, tier) {
  const plan = outwardRing(OUTLINE);
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length];
    face(
      out,
      'clay',
      [
        [a[0], -3, a[1]],
        [b[0], -3, b[1]],
        [b[0], DECK, b[1]],
        [a[0], DECK, a[1]],
      ],
      [a[1] - b[1], 0, b[0] - a[0]],
      PODIUM,
    );
  });
  const cap = earcut(plan.flat());
  for (let i = 0; i < cap.length; i += 3)
    face(
      out,
      'roof',
      cap.slice(i, i + 3).map((k) => [plan[k][0], DECK, plan[k][1]]),
      [0, 1, 0],
      ROOF,
    );
  if (tier) {
    plan.forEach((a, i) => {
      const b = plan[(i + 1) % plan.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 9) return;
      const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        n = [-d[1], d[0]],
        count = Math.max(1, Math.round(l / 7.4));
      const P = (u, y, e) => [a[0] + d[0] * u + n[0] * e, y, a[1] + d[1] * u + n[1] * e],
        out3 = [n[0], 0, n[1]],
        side = [d[0], 0, d[1]];
      for (let k = 0; k <= count; k++) {
        const u = 0.5 + ((l - 1) * k) / count,
          top = DECK + 0.9;
        face(
          out,
          'trim',
          [
            P(u - 0.42, -3, 0.5),
            P(u + 0.42, -3, 0.5),
            P(u + 0.42, top, 0.5),
            P(u - 0.42, top, 0.5),
          ],
          out3,
          PILASTER,
        );
        face(
          out,
          'trim',
          [
            P(u - 0.42, -3, -0.3),
            P(u - 0.42, -3, 0.5),
            P(u - 0.42, top, 0.5),
            P(u - 0.42, top, -0.3),
          ],
          minus(side),
          PILASTER,
        );
        face(
          out,
          'trim',
          [
            P(u + 0.42, -3, -0.3),
            P(u + 0.42, -3, 0.5),
            P(u + 0.42, top, 0.5),
            P(u + 0.42, top, -0.3),
          ],
          side,
          PILASTER,
        );
        face(
          out,
          'trim',
          [
            P(u - 0.42, top, -0.3),
            P(u + 0.42, top, -0.3),
            P(u + 0.42, top, 0.5),
            P(u - 0.42, top, 0.5),
          ],
          [0, 1, 0],
          PILASTER,
        );
        if (tier === 2)
          face(
            out,
            'trim',
            [
              P(u - 0.42, DECK, -0.3),
              P(u + 0.42, DECK, -0.3),
              P(u + 0.42, top, -0.3),
              P(u - 0.42, top, -0.3),
            ],
            minus(out3),
            PILASTER,
          );
        if (k === count) continue;
        const w = (l - 1) / count;
        for (const t of [0.36, 0.64]) {
          const m = u + w * t;
          for (const [y0, y1] of tier === 2
            ? [
                [1.4, 5],
                [6.2, 10.2],
              ]
            : [[1.4, 10.2]])
            face(
              out,
              'glass',
              [
                P(m - 0.6, y0, 0.06),
                P(m + 0.6, y0, 0.06),
                P(m + 0.6, y1, 0.06),
                P(m - 0.6, y1, 0.06),
              ],
              out3,
              GLASS,
            );
        }
      }
    });
  }
  // A second level steps back on the river-far half of the roof.
  block(out, 'clay', [-24, 21, -37, 5], DECK, 15.4, PANEL);
  // Porch in the middle of the river side.
  const z0 = 47,
    z1 = 52.6;
  block(out, 'clay', [-9.6, 9.6, z0 - 1, z1], -3, 8.8, PIER);
  if (tier) {
    for (const x of [-5.6, 0, 5.6]) {
      const h = x ? 5.8 : 6.8,
        w = 1.75,
        z = z1 + 0.06;
      face(
        out,
        'glass',
        [
          [x - w, 0.6, z],
          [x + w, 0.6, z],
          [x + w, h - 1.9, z],
          [x - w, h - 1.9, z],
        ],
        [0, 0, 1],
        GLASS,
      );
      face(
        out,
        'glass',
        [
          [x - w, h - 1.9, z],
          [x + w, h - 1.9, z],
          [x, h, z],
        ],
        [0, 0, 1],
        GLASS,
      );
    }
    for (const x of [-9, -2.8, 2.8, 9]) {
      block(out, 'trim', [x - 0.5, x + 0.5, z1 - 0.3, z1 + 0.55], -3, 9.7, PILASTER);
      if (tier === 2) horn(out, x, z1 + 0.1, 9.65, 1.5, [0, 0.2], 1);
    }
    for (let i = 0; i < 4; i++)
      block(
        out,
        'roof',
        [-10.4, 10.4, z1 - 0.2, z1 + 0.9 + 0.5 * (i + 1)],
        i === 3 ? -3 : 0,
        0.6 - 0.15 * i,
        STEP,
      );
  }
}

function build(out, tier) {
  podium(out, tier);
  shaft(out, tier);
  crown(out, tier);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
