/**
 * Peace Palace, The Hague. Four roofed ranges round an open court, set out on the mapped outline:
 * the long front range with its loggia between two stair turrets, the 80 m bell tower at the left
 * corner, a gabled pavilion with a stained-glass window and the smaller tower at the right, and the
 * great hall roof running back into the court. +Z is the front toward Carnegieplein, +X is north.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'trim', roughness: 0.8, metallic: 0 },
  slate: { graph: 'slate', slot: 'roof', roughness: 0.8, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'trim', roughness: 0.74, metallic: 0.06 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'leaded windows and shaded openings',
    slot: 'window',
    roughness: 0.4,
    metallic: 0.04,
  },
};
const brick = rgb('9b5546'),
  brickShade = rgb('8f4e40'),
  stone = rgb('d0c6ae'),
  stoneDark = rgb('b7ac95'),
  slate = rgb('6b737b'),
  slateDark = rgb('565e66'),
  copper = rgb('6d4540'),
  capstone = rgb('5d554d'),
  turretCap = rgb('85796a'),
  iron = rgb('3c4245'),
  shade = rgb('30312f'),
  pane = rgb('46525a'),
  dial = rgb('24303a'),
  gilt = rgb('c9a64c'),
  gravel = rgb('b5ab98'),
  lawn = rgb('6f8156');
const REF = 'palette:#ffffff';
const FRONT = facade([0, 24], [1, 0]);
const south = -30.9,
  north = 23.6;

/** Flat wall between u0..u1 and y0..y1 with arched holes [centre, half width, sill, crown]. */
function pierced(out, slot, F, u0, u1, y0, y1, d, holes, color, steps, reveal, back) {
  const rings = holes.map(([u, r, sill, crown]) => {
    const spring = crown - r,
      ring = [[u - r, sill]];
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI - (i * Math.PI) / steps;
      ring.push([u + r * Math.cos(a), spring + r * Math.sin(a)]);
    }
    ring.push([u + r, sill]);
    return ring;
  });
  const points = [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ],
    starts = [];
  for (const ring of rings) {
    starts.push(points.length);
    points.push(...ring);
  }
  const index = earcut(points.flat(), starts);
  for (let i = 0; i < index.length; i += 3) {
    const t = [0, 1, 2].map((k) => points[index[i + k]]);
    const area =
      (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
    if (Math.abs(area) < 1e-6) continue;
    const p = (area > 0 ? t : [t[0], t[2], t[1]]).map(([u, y]) => F.P(u, y, d));
    out.addTriangle(
      slot,
      REF,
      p,
      [F.normal[0], 0, F.normal[1]],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
  for (const ring of rings) {
    for (let i = 0; i + 1 < ring.length; i++) {
      const [ua, ya] = ring[i],
        [ub, yb] = ring[i + 1];
      quad4(
        out,
        'stone',
        F.P(ua, ya, d - reveal),
        F.P(ub, yb, d - reveal),
        F.P(ub, yb, d),
        F.P(ua, ya, d),
        stoneDark,
      );
    }
    const [a, b] = [ring[0], ring.at(-1)];
    quad4(
      out,
      'stone',
      F.P(a[0], a[1], d),
      F.P(b[0], b[1], d),
      F.P(b[0], b[1], d - reveal),
      F.P(a[0], a[1], d - reveal),
      stoneDark,
    );
    if (back)
      fan(
        out,
        'glass',
        [ring[0], ring.at(-1), ...ring.slice(1, -1).reverse()].map(([u, y]) =>
          F.P(u, y, d - reveal),
        ),
        back,
      );
  }
}
/** Stone ring round an arched opening. */
function archRing(out, F, u, r, sill, crown, width, d, steps, color = stone) {
  const spring = crown - r;
  const line = (radius) => {
    const p = [[u - radius, sill]];
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI - (i * Math.PI) / steps;
      p.push([u + radius * Math.cos(a), spring + radius * Math.sin(a)]);
    }
    p.push([u + radius, sill]);
    return p;
  };
  const a = line(r),
    b = line(r + width);
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(
      out,
      'stone',
      F.P(...a[i], d),
      F.P(...a[i + 1], d),
      F.P(...b[i + 1], d),
      F.P(...b[i], d),
      color,
    );
    quad4(
      out,
      'stone',
      F.P(...b[i], d),
      F.P(...b[i + 1], d),
      F.P(...b[i + 1], 0),
      F.P(...b[i], 0),
      color,
    );
  }
}
/** Round or many-sided shaft from [height, radius] steps; `turn` in half steps. */
function shaft(out, slot, x, z, sides, steps, color, turn = 0.5) {
  loft(
    out,
    slot,
    steps.map(([y, r]) =>
      Array.from({ length: sides }, (_, i) => {
        const a = ((i + turn) * Math.PI * 2) / sides;
        return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
      }),
    ),
    color,
  );
}
const rect = (x0, x1, z0, z1, y) => [
  [x0, y, z1],
  [x1, y, z1],
  [x1, y, z0],
  [x0, y, z0],
];
/** Roof from an eaves rectangle to a ridge rectangle. */
function hip(out, eave, y0, ridge, y1, color = slate) {
  loft(out, 'slate', [rect(...eave, y0), rect(...ridge, y1)], color);
}
const block = (out, x0, x1, z0, z1, y1, color = brick) =>
  abox(out, 'brick', [x0, -2, z0], [x1, y1, z1], color, { bottom: false });

/** Cross window with a stone surround. */
function cross(out, F, u, y, w, h, detail, bars = 2) {
  if (detail < 2) {
    quad4(
      out,
      'stone',
      F.P(u - w / 2 - 0.3, y - 0.3, 0.05),
      F.P(u + w / 2 + 0.3, y - 0.3, 0.05),
      F.P(u + w / 2 + 0.3, y + h + 0.3, 0.05),
      F.P(u - w / 2 - 0.3, y + h + 0.3, 0.05),
      stone,
    );
    quad4(
      out,
      'glass',
      F.P(u - w / 2, y, 0.12),
      F.P(u + w / 2, y, 0.12),
      F.P(u + w / 2, y + h, 0.12),
      F.P(u - w / 2, y + h, 0.12),
      pane,
    );
    return;
  }
  opening(out, F, u, y, w, h, {
    glass: pane,
    frame: stone,
    frameSlot: 'stone',
    frameWidth: 0.3,
    frameDepth: 0.16,
    mullions: bars,
    transoms: 1,
    mullionColor: stone,
    sill: false,
  });
}
/** String course: a moulding near by, a flat stripe in the middle distance. */
function course(out, F, u0, u1, y0, y1, d, detail) {
  if (detail > 1) fbox(out, 'stone', F, u0, u1, y0, y1, 0, d, stone, { bottom: true });
  else
    quad4(
      out,
      'stone',
      F.P(u0, y0, 0.08),
      F.P(u1, y0, 0.08),
      F.P(u1, y1, 0.08),
      F.P(u0, y1, 0.08),
      stone,
    );
}
/** Small slate dormer standing on a roof slope; z is its front, y its foot. */
function dormer(out, F, u, y, d, w, h, detail) {
  const p = (du, dy, dd) => F.P(u + du, y + dy, d + dd);
  const r = w / 2;
  quad4(
    out,
    'copper',
    p(-r, 0, 0),
    p(r, 0, 0),
    p(r, h, 0),
    p(-r, h, 0),
    detail > 1 ? iron : slateDark,
  );
  quad4(out, 'slate', p(r, 0, 0), p(r, 0, -h), p(r, h, -h), p(r, h, 0), slateDark);
  quad4(out, 'slate', p(-r, 0, -h), p(-r, 0, 0), p(-r, h, 0), p(-r, h, -h), slateDark);
  const top = [
    [-r - 0.12, h, 0.12],
    [r + 0.12, h, 0.12],
    [r + 0.12, h, -h],
    [-r - 0.12, h, -h],
  ];
  for (let i = 0; i < 4; i++)
    tri(out, 'slate', p(...top[i]), p(...top[(i + 1) % 4]), p(0, h * 2.1, -h * 0.42), slateDark);
}
/** Gable wall (brick, stone coping) standing in a facade: half width, eaves height, apex height. */
function gable(out, F, u, half, y0, y1, thick, detail, lift = 0.9) {
  const front = (d) => [
    [u - half, y0, d],
    [u + half, y0, d],
    [u, y1, d],
  ];
  const f = front(0).map(([a, y, d]) => F.P(a, y, d)),
    b = front(-thick).map(([a, y, d]) => F.P(a, y, d));
  tri(out, 'brick', f[0], f[1], f[2], brick);
  tri(out, 'brick', b[1], b[0], b[2], brick);
  for (const s of [-1, 1]) {
    const q = [
      [u + s * (half + 0.35), y0 - 0.1],
      [u, y1 + lift - 0.2],
    ];
    const w = 0.55;
    const pts = [
      [q[0][0], q[0][1] + w],
      [q[1][0], q[1][1] + w],
      [q[1][0], q[1][1] - w],
      [q[0][0], q[0][1] - w],
    ];
    const P = (i, d) => F.P(pts[i][0], pts[i][1], d);
    const o = s < 0 ? [3, 2, 1, 0] : [0, 1, 2, 3];
    const [a, c, e, g] = o;
    quad4(out, 'stone', P(a, 0.18), P(c, 0.18), P(e, 0.18), P(g, 0.18), stone);
    if (detail)
      quad4(
        out,
        'stone',
        P(g, -thick - 0.1),
        P(e, -thick - 0.1),
        P(c, -thick - 0.1),
        P(a, -thick - 0.1),
        stone,
      );
    const [t0, t1] = s < 0 ? [0, 1] : [1, 0];
    quad4(out, 'stone', P(t0, 0.18), P(t1, 0.18), P(t1, -thick - 0.1), P(t0, -thick - 0.1), stone);
    if (detail) {
      const [l0, l1] = s < 0 ? [2, 3] : [3, 2];
      quad4(
        out,
        'stone',
        P(l0, 0.18),
        P(l1, 0.18),
        P(l1, -thick - 0.1),
        P(l0, -thick - 0.1),
        stone,
      );
    }
  }
}

function bellTower(out, detail) {
  const x0 = -39.9,
    x1 = -30.9,
    z0 = 11.6,
    z1 = 20.6,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    r = 4.5;
  abox(out, 'brick', [x0, -2, z0], [x1, 47.6, z1], brick, { bottom: false });
  abox(out, 'stone', [x0 - 0.12, -2, z0 - 0.12], [x1 + 0.12, 4.6, z1 + 0.12], stone, {
    bottom: false,
  });
  const faces = [
    facade([cx, z1], [1, 0]),
    facade([x0, cz], [0, 1]),
    facade([cx, z0], [-1, 0]),
    facade([x1, cz], [0, -1]),
  ];
  // Corbelled belfry stage with its corner turrets.
  const c = 0.55;
  loft(
    out,
    'brick',
    [
      rect(x0, x1, z0, z1, 37.4),
      rect(x0 - c, x1 + c, z0 - c, z1 + c, 39.6),
      rect(x0 - c, x1 + c, z0 - c, z1 + c, 48),
    ],
    brick,
  );
  abox(out, 'stone', [x0 - 0.85, 40.6, z0 - 0.85], [x1 + 0.85, 41.1, z1 + 0.85], stone);
  abox(out, 'stone', [x0 - 0.75, 47.2, z0 - 0.75], [x1 + 0.75, 47.8, z1 + 0.75], stone);
  const corner = detail > 1 ? 8 : 4;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = cx + sx * (r + 0.1),
        z = cz + sz * (r + 0.1);
      shaft(
        out,
        'brick',
        x,
        z,
        corner,
        [
          [36.1, 0.35],
          [38.2, 1.45],
          [48.3, 1.45],
        ],
        brickShade,
      );
      if (detail)
        shaft(
          out,
          'stone',
          x,
          z,
          corner,
          [
            [36.9, 0.95],
            [38.5, 1.62],
            [39.0, 1.62],
          ],
          stone,
        );
      shaft(
        out,
        'slate',
        x,
        z,
        corner,
        [
          [48.2, 1.75],
          [52.4, 0.12],
        ],
        capstone,
      );
      if (detail > 1)
        shaft(
          out,
          'copper',
          x,
          z,
          4,
          [
            [52.3, 0.12],
            [53.6, 0.05],
          ],
          iron,
        );
    }
  // Set-back bell stage, octagon and cone.
  const s = 3.35;
  loft(
    out,
    'brick',
    [
      rect(cx - 4.3, cx + 4.3, cz - 4.3, cz + 4.3, 47.7),
      rect(cx - s, cx + s, cz - s, cz + s, 49.6),
      rect(cx - s, cx + s, cz - s, cz + s, 63.6),
    ],
    brick,
  );
  abox(out, 'stone', [cx - 3.75, 59.4, cz - 3.75], [cx + 3.75, 60.1, cz + 3.75], stone);
  abox(out, 'stone', [cx - 3.6, 63.4, cz - 3.6], [cx + 3.6, 63.9, cz + 3.6], stone);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = cx + sx * (s - 0.1),
        z = cz + sz * (s - 0.1);
      if (!detail) continue;
      const n = detail > 1 ? 6 : 4;
      shaft(
        out,
        'brick',
        x,
        z,
        n,
        [
          [56.2, 0.3],
          [58, 0.8],
          [64.2, 0.8],
        ],
        brickShade,
      );
      shaft(
        out,
        'slate',
        x,
        z,
        n,
        [
          [64.1, 0.95],
          [66.8, 0.08],
        ],
        capstone,
      );
    }
  shaft(
    out,
    'stone',
    cx,
    cz,
    8,
    [
      [63.8, 2.75],
      [68.2, 2.55],
    ],
    stoneDark,
  );
  shaft(
    out,
    'slate',
    cx,
    cz,
    detail > 1 ? 16 : 8,
    [
      [68.1, 3],
      [69.4, 2.45],
      [77.2, 0.16],
    ],
    capstone,
  );
  shaft(
    out,
    'copper',
    cx,
    cz,
    detail ? 4 : 3,
    [
      [77, 0.14],
      [80, 0.05],
    ],
    iron,
  );
  if (detail > 1)
    abox(out, 'copper', [cx - 0.7, 78.6, cz - 0.04], [cx + 0.7, 79.1, cz + 0.04], gilt);

  faces.forEach((F, side) => {
    // Tall stone window, clock, gallery and louvred bell opening on each side.
    const stair = side === 0 || side === 3;
    if (!detail) {
      quad4(
        out,
        'stone',
        F.P(-2, 17, 0.1),
        F.P(2, 17, 0.1),
        F.P(2, 36.6, 0.1),
        F.P(-2, 36.6, 0.1),
        stoneDark,
      );
      quad4(
        out,
        'glass',
        F.P(-3, 42.2, 0.62),
        F.P(3, 42.2, 0.62),
        F.P(3, 45.2, 0.62),
        F.P(-3, 45.2, 0.62),
        shade,
      );
      quad4(
        out,
        'glass',
        F.P(-0.9, 50.4, 0),
        F.P(0.9, 50.4, 0),
        F.P(0.9, 57, 0),
        F.P(-0.9, 57, 0),
        shade,
      );
      return;
    }
    course(out, F, -4.62, 4.62, 15.2, 15.8, 0.18, detail);
    archRing(out, F, 0, 2.55, 30.2, 35.35, 0.9, 0.22, detail > 1 ? 14 : 8, stone);
    quad4(
      out,
      'stone',
      F.P(-2.7, 15.8, 0.1),
      F.P(2.7, 15.8, 0.1),
      F.P(2.7, 30.3, 0.1),
      F.P(-2.7, 30.3, 0.1),
      stone,
    );
    const steps = detail > 1 ? 20 : 10;
    const disc = (radius, d, slot, color) =>
      fan(
        out,
        slot,
        Array.from({ length: steps }, (_, i) => {
          const a = (i * 2 * Math.PI) / steps;
          return F.P(radius * Math.cos(a), 32.7 + radius * Math.sin(a), d);
        }),
        color,
      );
    disc(2.5, 0.06, 'stone', stoneDark);
    disc(2.05, 0.14, 'glass', dial);
    if (detail > 1) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          p = (q, w) =>
            F.P(q * Math.cos(a) - w * Math.sin(a), 32.7 + q * Math.sin(a) + w * Math.cos(a), 0.19);
        quad4(out, 'copper', p(1.5, -0.07), p(1.9, -0.07), p(1.9, 0.07), p(1.5, 0.07), gilt);
      }
      for (const [a, l] of [
        [2.2, 1.05],
        [0.5, 1.5],
      ]) {
        const p = (q, w) =>
          F.P(q * Math.cos(a) - w * Math.sin(a), 32.7 + q * Math.sin(a) + w * Math.cos(a), 0.23);
        quad4(out, 'copper', p(-0.2, -0.07), p(l, -0.05), p(l, 0.05), p(-0.2, 0.07), gilt);
      }
    }
    // Three tall brick panels under round heads, with stone bands and slits.
    for (const u of [-1.35, 0, 1.35]) {
      const seg = detail > 1 ? 6 : 2;
      fan(
        out,
        'brick',
        [
          F.P(u - 0.52, 16.4, 0.15),
          F.P(u + 0.52, 16.4, 0.15),
          ...Array.from({ length: seg + 1 }, (_, i) => {
            const a = (i * Math.PI) / seg;
            return F.P(u + 0.52 * Math.cos(a), 28.7 + 0.52 * Math.sin(a), 0.15);
          }),
        ],
        brick,
      );
      if (detail < 2) continue;
      for (const y of [20.1, 24.2])
        quad4(
          out,
          'stone',
          F.P(u - 0.52, y, 0.19),
          F.P(u + 0.52, y, 0.19),
          F.P(u + 0.52, y + 0.4, 0.19),
          F.P(u - 0.52, y + 0.4, 0.19),
          stone,
        );
      for (const y of [18.3, 21.6, 26.2])
        quad4(
          out,
          'glass',
          F.P(u - 0.13, y, 0.19),
          F.P(u + 0.13, y, 0.19),
          F.P(u + 0.13, y + 1.7, 0.19),
          F.P(u - 0.13, y + 1.7, 0.19),
          shade,
        );
    }
    // Open gallery.
    for (const u of [-1.95, 0, 1.95]) {
      const seg = detail > 1 ? 8 : 2;
      const G = facade(
        F.P(0, 0, c + 0.04).filter((_, i) => i !== 1),
        F.along,
      );
      fan(
        out,
        'glass',
        [
          G.P(u - 0.75, 42.2, 0.02),
          G.P(u + 0.75, 42.2, 0.02),
          ...Array.from({ length: seg + 1 }, (_, i) => {
            const a = (i * Math.PI) / seg;
            return G.P(u + 0.75 * Math.cos(a), 44.2 + 0.75 * Math.sin(a), 0.02);
          }),
        ],
        shade,
      );
      if (detail > 1) archRing(out, G, u, 0.75, 42.2, 44.95, 0.2, 0.14, seg, stone);
    }
    fbox(out, 'stone', F, -3.2, 3.2, 41.1, 42, c, c + 0.35, stone);
    if (detail > 1) {
      for (const u of [-2.2, -0.75, 0.75, 2.2])
        fbox(out, 'stone', F, u - 0.25, u + 0.25, 38.6, 40.7, 0.3, 0.8, stone);
    }
    // Bell opening on the set-back stage.
    const B = facade(
      F.P(0, 0, s - r).filter((_, i) => i !== 1),
      F.along,
    );
    archRing(out, B, 0, 0.95, 50.4, 57, 0.45, 0.14, detail > 1 ? 8 : 3, stone);
    fan(
      out,
      'glass',
      [
        B.P(-0.95, 50.4, 0.03),
        B.P(0.95, 50.4, 0.03),
        ...Array.from({ length: 7 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return B.P(0.95 * Math.cos(a), 56.05 + 0.95 * Math.sin(a), 0.03);
        }),
      ],
      shade,
    );
    if (detail > 1)
      for (let i = 0; i < 6; i++)
        fbox(out, 'stone', B, -0.95, 0.95, 51 + i * 0.85, 51.25 + i * 0.85, 0.02, 0.12, stoneDark);
    // Foot: door or window and the first-floor stone window.
    if (side < 2) {
      archRing(out, F, 0, 1.35, 1.8, 6.6, 0.7, 0.24, detail > 1 ? 8 : 5, stone);
      fan(
        out,
        'glass',
        [
          F.P(-1.35, 1.8, 0.16),
          F.P(1.35, 1.8, 0.16),
          ...Array.from({ length: 7 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return F.P(1.35 * Math.cos(a), 5.25 + 1.35 * Math.sin(a), 0.16);
          }),
        ],
        shade,
      );
      quad4(
        out,
        'stone',
        F.P(-2.7, 8, 0.08),
        F.P(2.7, 8, 0.08),
        F.P(2.7, 14.4, 0.08),
        F.P(-2.7, 14.4, 0.08),
        stone,
      );
      if (detail > 1)
        for (const u of [-2.15, 2.15]) {
          const [x, , z] = F.P(u, 0, 0.3);
          shaft(
            out,
            'stone',
            x,
            z,
            6,
            [
              [8.4, 0.12],
              [9.2, 0.34],
              [11.9, 0.3],
              [12.4, 0.13],
              [12.9, 0.17],
            ],
            stoneDark,
          );
        }
      cross(
        out,
        facade(
          F.P(0, 0, 0.1).filter((_, i) => i !== 1),
          F.along,
        ),
        0,
        9,
        2.6,
        4,
        detail,
      );
    }
    if (stair && detail > 1)
      for (const y of [8, 14, 20, 26])
        quad4(
          out,
          'glass',
          F.P(3.5, y, 0.04),
          F.P(3.9, y, 0.04),
          F.P(3.9, y + 1.4, 0.04),
          F.P(3.5, y + 1.4, 0.04),
          shade,
        );
  });
}

function smallTower(out, detail) {
  const x = 34.2,
    z = -3.9,
    r = 2.5;
  abox(out, 'brick', [x - r, -2, z - r], [x + r, 34, z + r], brick, { bottom: false });
  abox(out, 'stone', [x - r - 0.12, -2, z - r - 0.12], [x + r + 0.12, 3, z + r + 0.12], stone, {
    bottom: false,
  });
  for (const y of detail ? [18, 27.6, 33.4] : [33.4])
    abox(
      out,
      'stone',
      [x - r - 0.18, y, z - r - 0.18],
      [x + r + 0.18, y + 0.5, z + r + 0.18],
      stone,
    );
  const n = detail > 1 ? 6 : 4;
  if (detail)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        shaft(
          out,
          'brick',
          x + sx * 2.2,
          z + sz * 2.2,
          n,
          [
            [31.4, 0.2],
            [32.6, 0.62],
            [35.4, 0.62],
          ],
          brickShade,
        );
        shaft(
          out,
          'slate',
          x + sx * 2.2,
          z + sz * 2.2,
          n,
          [
            [35.3, 0.78],
            [38.2, 0.06],
          ],
          slate,
        );
      }
  const round = detail ? 8 : 5;
  shaft(
    out,
    'stone',
    x,
    z,
    round,
    [
      [33.8, 2.2],
      [39.6, 2.05],
    ],
    stoneDark,
  );
  shaft(
    out,
    'slate',
    x,
    z,
    round,
    detail
      ? [
          [39.5, 2.5],
          [40.6, 1.9],
          [47.6, 0.1],
        ]
      : [
          [39.5, 2.4],
          [48.6, 0.06],
        ],
    copper,
  );
  if (detail)
    shaft(
      out,
      'copper',
      x,
      z,
      4,
      [
        [47.4, 0.1],
        [50, 0.04],
      ],
      iron,
    );
  if (!detail) return;
  for (const F of [
    facade([x, z + r], [1, 0]),
    facade([x + r, z], [0, -1]),
    facade([x, z - r], [-1, 0]),
    facade([x - r, z], [0, 1]),
  ])
    for (const y of [21, 29.4])
      quad4(
        out,
        'glass',
        F.P(-0.55, y, 0.05),
        F.P(0.55, y, 0.05),
        F.P(0.55, y + 2.8, 0.05),
        F.P(-0.55, y + 2.8, 0.05),
        shade,
      );
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      F = facade([x + 2.0 * Math.sin(a), z + 2.0 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    quad4(
      out,
      'glass',
      F.P(-0.35, 35.6, 0.03),
      F.P(0.35, 35.6, 0.03),
      F.P(0.35, 38.4, 0.03),
      F.P(-0.35, 38.4, 0.03),
      shade,
    );
  }
}

function frontRange(out, detail) {
  // Loggia, stone-framed first floor and parapet, x -24.6..21.6.
  const arches = [-21.4, -17, -12.6, -8.2, 5.2, 9.6, 14, 18.4];
  const steps = detail > 1 ? 10 : 4;
  block(out, south, 24.6, 7, 20.9, 17.7);
  if (detail) abox(out, 'stone', [south, -2, 12], [-24.8, 4.4, 21], stone, { bottom: false });
  const base = 1.7;
  if (!detail) {
    abox(out, 'brick', [-24.6, -2, 20.5], [21.6, 17.7, 24], brick, { bottom: false });
    // Far level: a pale arcade base, dark arches and the row of stone-framed windows.
    const strip = (slot, l, r, y, top, offset, tint) =>
      quad4(
        out,
        slot,
        FRONT.P(l, y, offset),
        FRONT.P(r, y, offset),
        FRONT.P(r, top, offset),
        FRONT.P(l, top, offset),
        tint,
      );
    strip('stone', -24.6, 21.6, -2, 6.6, 0.05, stoneDark);
    for (const u of [...arches, -1.5]) strip('glass', u - 1.3, u + 1.3, 1.8, 5.9, 0.1, shade);
    strip('stone', -24.6, 21.6, 8.4, 13.4, 0.05, stoneDark);
    for (const u of [-21.2, -16.8, -12.4, -8, -1.5, 5, 9.4, 13.8, 18.2]) {
      strip('glass', u - 1.25, u + 1.25, 8.9, 12.9, 0.1, pane);
    }
  } else {
    abox(out, 'brick', [-24.6, 7.4, 20.6], [21.6, 17.7, 24], brick);
    const holes = [...arches.map((u) => [u, 1.6, base, 6.4]), [-1.5, 1.55, base, 6.5]];
    pierced(out, 'brick', FRONT, -24.6, 21.6, -2, 7.4, 0, holes, brick, steps, 2.6, null);
    const edges = [
      -24.6,
      ...holes
        .map(([u, r]) => [u - r, u + r])
        .sort((a, b) => a[0] - b[0])
        .flat(),
      21.6,
    ];
    for (let i = 0; i < edges.length; i += 2) {
      if (detail > 1) fbox(out, 'stone', FRONT, edges[i], edges[i + 1], -2, 4.5, 0, 0.12, stone);
      else course(out, FRONT, edges[i], edges[i + 1], -2, 4.5, 0, detail);
      if (detail > 1 && edges[i + 1] - edges[i] < 2) {
        const [x, , z] = FRONT.P((edges[i] + edges[i + 1]) / 2, 0, 0.16);
        shaft(
          out,
          'stone',
          x,
          z,
          8,
          [
            [1.7, 0.34],
            [4.3, 0.3],
            [4.75, 0.5],
          ],
          stoneDark,
        );
      }
    }
    // Shaded loggia behind the arches: floor and rear wall with doors.
    abox(out, 'paving', [-24.6, -2, 20.6], [21.6, base - 0.05, 23.95], gravel, { bottom: false });
    quad4(
      out,
      'brick',
      [-24.6, base, 21.4],
      [21.6, base, 21.4],
      [21.6, 7.4, 21.4],
      [-24.6, 7.4, 21.4],
      brickShade,
    );
    if (detail > 1)
      for (const u of [...arches, -1.5])
        quad4(
          out,
          'glass',
          [u - 1, base + 0.03, 21.45],
          [u + 1, base + 0.03, 21.45],
          [u + 1, 5.4, 21.45],
          [u - 1, 5.4, 21.45],
          shade,
        );
    for (const [u, r, , crown] of holes)
      archRing(
        out,
        FRONT,
        u,
        r,
        4.4,
        crown,
        u === -1.5 ? 1.15 : 0.55,
        u === -1.5 ? 0.35 : 0.16,
        steps,
      );
    // Brick spandrels above the arcade, then the window band.
    course(out, FRONT, -24.6, 21.6, 7.5, 7.9, 0.22, detail);
    const wins = [-21.2, -16.8, -12.4, -8, 5, 9.4, 13.8, 18.2];
    for (const u of wins) cross(out, FRONT, u, 8.9, 2.6, 4, detail);
    cross(out, FRONT, -1.5, 8.9, 3.2, 4, detail);
    for (const u of [-4.6, 1.6]) cross(out, FRONT, u, 8.9, 0.8, 4, detail, 0);
    // Figures on consoles between the windows.
    for (const u of [-23.4, -19, -14.6, -10.2, -6, 3.1, 7.2, 11.6, 16, 20.4]) {
      course(out, FRONT, u - 0.4, u + 0.4, 8, 13.8, 0.14, detail);
      if (detail < 2) continue;
      fbox(out, 'stone', FRONT, u - 0.32, u + 0.32, 8.7, 9.3, 0.1, 0.6, stone, { bottom: true });
      const [x, , z] = FRONT.P(u, 0, 0.36);
      shaft(
        out,
        'stone',
        x,
        z,
        6,
        [
          [9.3, 0.3],
          [10.6, 0.3],
          [11.05, 0.12],
          [11.5, 0.16],
        ],
        stoneDark,
      );
      fbox(out, 'stone', FRONT, u - 0.36, u + 0.36, 12, 12.6, 0.1, 0.55, stone, { bottom: true });
    }
    course(out, FRONT, -24.6, 21.6, 13.7, 14.2, 0.26, detail);
    course(out, FRONT, -24.6, 21.6, 15, 15.4, 0.42, detail);
    fbox(out, 'stone', FRONT, -24.6, 21.6, 17.4, 17.8, -0.4, 0.12, stone);
    if (detail > 1) {
      for (const u of [-19, -14.6, -10.2, -6, 3.1, 7.2, 11.6, 16]) {
        fbox(out, 'stone', FRONT, u - 0.35, u + 0.35, 15.4, 17.5, 0, 0.18, stone);
        fan(
          out,
          'stone',
          Array.from({ length: 7 }, (_, i) =>
            FRONT.P(
              u + 0.9 * Math.cos((i * Math.PI) / 6),
              17.75 + 0.85 * Math.sin((i * Math.PI) / 6),
              0.1,
            ),
          ),
          stone,
        );
        fan(
          out,
          'stone',
          Array.from({ length: 7 }, (_, i) =>
            FRONT.P(
              u - 0.9 * Math.cos((i * Math.PI) / 6),
              17.75 + 0.85 * Math.sin((i * Math.PI) / 6),
              -0.25,
            ),
          ),
          stone,
        );
      }
    }
  }
  gable(out, FRONT, -1.5, 2.3, 17.6, 21.9, 0.6, detail, 0.3);
  if (detail > 1) {
    archRing(out, FRONT, -1.5, 0.45, 18, 20, 0.25, 0.1, 6, stone);
    quad4(
      out,
      'glass',
      FRONT.P(-1.95, 18, 0.05),
      FRONT.P(-1.05, 18, 0.05),
      FRONT.P(-1.05, 19.5, 0.05),
      FRONT.P(-1.95, 19.5, 0.05),
      shade,
    );
  }
  // Main roof: high middle with ornamental ridge, lower shoulders to tower and pavilion.
  hip(out, [south, 26, 6.6, 23.7], 17.2, [south, 26, 12.9, 17.2], 28);
  loft(
    out,
    'slate',
    [rect(-20.9, 16, 12.8, 17.25, 27.95), rect(-18.8, 13.9, 14.9, 15.15, 32)],
    slate,
  );
  if (detail) {
    abox(out, 'copper', [-18.9, 31.9, 14.85], [14, 32.35, 15.2], iron);
    if (detail > 1)
      for (let x = -18.6; x < 14; x += 1.35)
        abox(out, 'copper', [x - 0.06, 32.3, 14.98], [x + 0.06, 32.95, 15.08], iron, {
          bottom: false,
        });
  }
  for (const x of [-11.2, 6.7]) {
    abox(out, 'brick', [x - 0.55, 27, 14.4], [x + 0.55, 35.6, 15.8], brickShade);
    abox(out, 'stone', [x - 0.72, 35.5, 14.2], [x + 0.72, 36.3, 16], stone);
  }
  // Ridge turret.
  if (!detail) {
    shaft(
      out,
      'copper',
      -2.3,
      15,
      4,
      [
        [29.5, 1.5],
        [37.4, 1.2],
        [38.6, 0.85],
        [47.6, 0.08],
      ],
      copper,
    );
    return;
  }
  shaft(
    out,
    'slate',
    -2.3,
    15,
    8,
    [
      [29.5, 1.5],
      [34.2, 1.15],
    ],
    slateDark,
  );
  shaft(
    out,
    'copper',
    -2.3,
    15,
    8,
    [
      [34.1, 1.35],
      [34.5, 1.35],
    ],
    copper,
  );
  shaft(
    out,
    'copper',
    -2.3,
    15,
    8,
    [
      [34.4, 0.8],
      [37.4, 0.8],
    ],
    shade,
  );
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * Math.PI) / 4,
        x = -2.3 + 0.98 * Math.sin(a),
        z = 15 + 0.98 * Math.cos(a);
      abox(out, 'copper', [x - 0.11, 34.4, z - 0.11], [x + 0.11, 37.5, z + 0.11], copper, {
        bottom: false,
      });
    }
  shaft(
    out,
    'copper',
    -2.3,
    15,
    8,
    [
      [37.4, 1.4],
      [38.6, 0.85],
      [47.6, 0.08],
    ],
    copper,
  );
  // Dormers in three rows.
  const roofZ = (y) => 23.7 - ((y - 17.2) * 6.5) / 10.8 - 24;
  const rows = [
    [[-21, -16.8, -12.5, -8.2, 4.8, 9.2, 13.5, 17.8], 18.3, 1.1, 1.5],
    [[-18.6, -14.5, -10.3, -6.1, 2.3, 6.5, 10.7, 15], 22.4, 0.7, 0.95],
    [[-16.6, -12.5, -8.3, -4.2, 0, 4.2, 8.4, 12.6], 25.6, 0.6, 0.85],
  ];
  for (const [i, [us, y, w, h]] of rows.entries()) {
    if (detail < 2 && i) continue;
    for (const u of us) dormer(out, FRONT, u, y - 0.4, roofZ(y) + 0.35, w, h, detail);
  }
}

function stairTurrets(out, detail) {
  for (const x of [-25.6, 22.6]) {
    if (!detail) {
      abox(out, 'brick', [x - 1.15, -2, 21], [x + 1.15, 21.3, 24.5], brick, { bottom: false });
      shaft(
        out,
        'slate',
        x,
        23.1,
        4,
        [
          [21.2, 1.5],
          [24.4, 0.08],
        ],
        turretCap,
      );
      continue;
    }
    abox(out, 'brick', [x - 1.15, -2, 21], [x + 1.15, 19, 24.5], brick, { bottom: false });
    abox(out, 'stone', [x - 1.25, -2, 21], [x + 1.25, 4.4, 24.62], stone, { bottom: false });
    abox(out, 'stone', [x - 1.2, 5.6, 21], [x + 1.2, 8.8, 24.68], stone);
    abox(out, 'stone', [x - 1.3, 15, 21], [x + 1.3, 15.5, 24.75], stone);
    abox(out, 'stone', [x - 1.3, 18.8, 21.4], [x + 1.3, 19.3, 24.65], stone);
    shaft(
      out,
      'stone',
      x,
      23.1,
      8,
      [
        [19.2, 1.0],
        [21.4, 0.95],
      ],
      stoneDark,
    );
    shaft(
      out,
      'slate',
      x,
      23.1,
      8,
      [
        [21.3, 1.25],
        [24.4, 0.08],
      ],
      turretCap,
    );
    if (detail > 1) {
      const F = facade([x, 24.5], [1, 0]);
      quad4(
        out,
        'glass',
        F.P(-0.2, 9.8, 0.04),
        F.P(0.2, 9.8, 0.04),
        F.P(0.2, 13.4, 0.04),
        F.P(-0.2, 13.4, 0.04),
        shade,
      );
    }
  }
}

function northPavilion(out, detail) {
  const F = facade([30, 20.6], [1, 0]),
    side = facade([36.7, 9], [0, -1]);
  block(out, 15.65, 36.7, -6.7, 20.6, 17.4);
  abox(out, 'stone', [23.8, -2, -6.8], [36.82, 4.4, 20.74], stone, { bottom: false });
  hip(out, [23.4, 36.5, -4, 20.2], 17.2, [29.9, 30.1, -0.5, 20.2], 29.4);
  gable(out, F, 0, 5.4, 17.4, 28.6, 0.7, detail);
  // Corner turret with a domed cap.
  const round = detail > 1 ? 8 : 6;
  if (detail)
    shaft(
      out,
      'brick',
      35.7,
      19.6,
      round,
      [
        [-2, 1.35],
        [19.6, 1.35],
      ],
      brickShade,
    );
  if (detail)
    shaft(
      out,
      'stone',
      35.7,
      19.6,
      round,
      [
        [19.5, 1.5],
        [20.2, 1.5],
        [21.6, 0.85],
        [22.1, 0.1],
      ],
      stone,
    );
  if (!detail) {
    quad4(
      out,
      'glass',
      F.P(-2, 6.6, 0.06),
      F.P(2, 6.6, 0.06),
      F.P(2, 12, 0.06),
      F.P(-2, 12, 0.06),
      pane,
    );
    return;
  }
  const steps = detail > 1 ? 10 : 6;
  quad4(
    out,
    'stone',
    F.P(-3, 5.8, 0.06),
    F.P(3, 5.8, 0.06),
    F.P(3, 13.6, 0.06),
    F.P(-3, 13.6, 0.06),
    stone,
  );
  archRing(out, F, 0, 2, 6.6, 12, 0.5, 0.22, steps);
  fan(
    out,
    'glass',
    [
      F.P(-2, 6.6, 0.12),
      F.P(2, 6.6, 0.12),
      ...Array.from({ length: steps + 1 }, (_, i) =>
        F.P(2 * Math.cos((i * Math.PI) / steps), 10 + 2 * Math.sin((i * Math.PI) / steps), 0.12),
      ),
    ],
    pane,
  );
  if (detail > 1) {
    for (const u of [-1, 0, 1])
      fbox(out, 'stone', F, u - 0.07, u + 0.07, 6.6, 11.3, 0.1, 0.2, stone);
    fbox(out, 'stone', F, -2, 2, 9.1, 9.25, 0.1, 0.2, stone);
    for (const u of [-3.9, 3.9]) {
      fbox(out, 'stone', F, u - 0.4, u + 0.4, 9.2, 9.8, 0, 0.6, stone, { bottom: true });
      const [x, , z] = F.P(u, 0, 0.36);
      shaft(
        out,
        'stone',
        x,
        z,
        6,
        [
          [9.8, 0.32],
          [11.2, 0.32],
          [11.7, 0.13],
          [12.2, 0.17],
        ],
        stoneDark,
      );
    }
  }
  for (const u of [-1.35, 0, 1.35]) {
    if (detail > 1) archRing(out, F, u, 0.45, 18.2, 20.8, 0.18, 0.12, 6);
    quad4(
      out,
      'glass',
      F.P(u - 0.45, 18.2, 0.05),
      F.P(u + 0.45, 18.2, 0.05),
      F.P(u + 0.45, 20.4, 0.05),
      F.P(u - 0.45, 20.4, 0.05),
      shade,
    );
  }
  for (const y of [15, 17]) course(out, F, -6.4, 4.6, y, y + 0.4, 0.2, detail);
  for (const y of [15, 17]) course(out, side, -9.5, 12.8, y, y + 0.4, 0.2, detail);
  for (const u of [-6.4, -2.2, 2, 6.2]) {
    cross(out, side, u, 8.6, 2.4, 4.2, detail);
    if (detail > 1) cross(out, facade([36.82, 9], [0, -1]), u, 1, 1.6, 2.4, detail, 1);
  }
}

function southBlock(out, detail) {
  block(out, -39.9, -18.95, -6.9, 11.8, 17.4);
  block(out, -30.95, -26, 11, 20.6, 17.4);
  abox(out, 'stone', [-40.02, -2, -7.02], [-25.5, 3, 11.9], stone, { bottom: false });
  hip(out, [-39.7, -20.4, -6.5, 14], 17.2, [-33.2, -27, -6.5, 14], 29.6);
  const back = facade([-30, -6.9], [-1, 0]),
    side = facade([-39.9, 2.4], [0, 1]);
  // Shaped south gable with its wide coping.
  const g = [
    [-9.8, 17.3],
    [9.8, 17.3],
    [3.4, 29.9],
    [-3.4, 29.9],
  ];
  const P = (i, d) => back.P(...g[i], d);
  quad4(out, 'brick', P(0, 0), P(1, 0), P(2, 0), P(3, 0), brick);
  quad4(out, 'brick', P(1, -0.6), P(0, -0.6), P(3, -0.6), P(2, -0.6), brick);
  for (const i of [0, 1, 2, 3])
    quad4(out, 'stone', P(i, 0), P(i, -0.6), P((i + 1) % 4, -0.6), P((i + 1) % 4, 0), stone);
  const F = facade([-28.5, 20.6], [1, 0]);
  if (!detail) return;
  for (const y of [15, 17]) course(out, side, -9.3, 9, y, y + 0.4, 0.2, detail);
  for (const u of [-6.6, -2.3, 2, 6.3]) {
    cross(out, side, u, 8.6, 2.4, 4.2, detail);
    if (detail > 1)
      opening(out, side, u, 3.6, 2.3, 3.4, {
        head: 'round',
        glass: pane,
        frame: stone,
        frameSlot: 'stone',
        frameWidth: 0.4,
        sill: false,
        mullions: 1,
      });
  }
  for (const u of [5.2, 8.2]) cross(out, back, u, 8.6, 1.8, 4.2, detail, 1);
  for (const u of [-1.7, 1.7]) cross(out, back, u, 19.4, 1.4, 3, detail, 1);
  cross(out, F, 0, 9, 1.1, 3.6, detail, 0);
  cross(out, F, 0, 2.6, 1.1, 2.8, detail, 0);
}

function courtRanges(out, detail) {
  // Side ranges, rear range with its corner blocks, the court bay and the hall with its apse.
  block(out, -33.7, -18.6, -36, -5, 16.9, brickShade);
  block(out, 15.3, 30.3, -36, -5, 16.9, brickShade);
  block(out, -37.1, -18.6, -55.35, -34, 16.9, brickShade);
  block(out, 15.3, 33.6, -55.2, -33.8, 16.9, brickShade);
  block(out, -19, 16, -55.3, -41.8, 16.9, brickShade);
  hip(out, [-34, -18.3, -36, 0], 16.7, [-26.3, -26, -38, 6], 26.5);
  hip(out, [15, 30.6, -36, 6], 16.7, [23.1, 23.4, -38, 12], 27.4);
  hip(out, [-37.4, -18.2, -55.7, -33.7], 16.7, [-27.7, -27.5, -48.5, -40], 28);
  hip(out, [14.9, 33.9, -55.5, -33.5], 16.7, [24.4, 24.6, -48.5, -40], 28);
  hip(out, [-22, 19, -55.7, -41.4], 16.7, [-28, 25, -48.7, -48.4], 25.3);
  block(out, -7.9, 5.8, -42, -35.4, 16.5, brickShade);
  hip(out, [-8.2, 6.1, -48, -35.1], 16.3, [-1.2, -0.9, -48, -35.1], 23.8);
  gable(out, facade([-1.05, -35.4], [1, 0]), 0, 6.6, 16.4, 23.6, 0.5, detail, 0.7);
  for (const x of [-27.6, 24.5]) {
    abox(out, 'brick', [x - 0.6, 25.5, -45.9], [x + 0.6, 32, -44.3], brickShade);
    abox(out, 'stone', [x - 0.78, 31.8, -46.1], [x + 0.78, 32.6, -44.1], stone);
  }
  // Great hall.
  block(out, -11.2, 7.9, -3.9, 8, 17.9);
  const apse = [
    [-6.8, -3.8],
    [-6.7, -7.5],
    [-3.9, -10.2],
    [0.6, -10.2],
    [3.4, -7],
    [3.5, -3.8],
  ];
  const ring = (y, grow) =>
    apse.map(([x, z]) => [-1.65 + (x + 1.65) * grow, y, -3.8 + (z + 3.8) * grow]).reverse();
  loft(out, 'brick', [ring(-2, 1), ring(15.6, 1)], brickShade);
  loft(out, 'slate', [ring(15.5, 1.06), ring(25.5, 0.12)], slate);
  hip(out, [-11.5, 8.2, -4.2, 12], 17.7, [-4.6, 1.5, -0.6, 12], 29.4);
  // Low links and the raised court.
  block(out, -19.3, 16, 1.6, 7.4, 9.5, brickShade);
  abox(out, 'paving', [-19.4, -2, -41.9], [16, 2.3, 1.7], gravel, { bottom: false });
  if (detail) {
    for (const [x0, x1] of [
      [-16.8, -4.6],
      [1.4, 13.6],
    ])
      abox(out, 'paving', [x0, 2.2, -32.6], [x1, 2.36, -12.6], lawn, { bottom: false });
    shaft(
      out,
      'stone',
      -1.6,
      -22.5,
      8,
      [
        [2.2, 2],
        [2.95, 2],
      ],
      stone,
      0,
    );
    shaft(
      out,
      'stone',
      -1.6,
      -22.5,
      6,
      [
        [2.9, 0.35],
        [4.4, 0.25],
        [4.6, 0.9],
        [4.8, 0.9],
      ],
      stoneDark,
    );
  }
  // Eight-sided bay windows on the garden fronts, closed by a stone edge below the eaves.
  for (const [x, z, r, nx, nz] of detail === 0
    ? []
    : [
        [-33.7, -15.1, 1.75, -1, 0],
        [-33.7, -25.6, 1.75, -1, 0],
        [30.3, -14.9, 1.75, 1, 0],
        [30.3, -25.4, 1.75, 1, 0],
        [-31, -55.4, 2, 0, -1],
        [27.9, -55.2, 2, 0, -1],
      ]) {
    shaft(
      out,
      'brick',
      x,
      z,
      8,
      [
        [-2, r],
        [15, r],
      ],
      brick,
    );
    shaft(
      out,
      'stone',
      x,
      z,
      8,
      [
        [14.9, r + 0.16],
        [15.6, r + 0.16],
        [16.1, r * 0.6],
      ],
      stone,
    );
    if (detail > 1) {
      shaft(
        out,
        'stone',
        x,
        z,
        8,
        [
          [-2, r + 0.12],
          [2.6, r + 0.12],
        ],
        stone,
      );
      const base = Math.atan2(nx, nz),
        flat = r * Math.cos(Math.PI / 8);
      for (const step of [-1, 0, 1]) {
        const a = base + (step * Math.PI) / 4,
          F = facade([x + flat * Math.sin(a), z + flat * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
        for (const [y, h] of [
          [3.6, 2.8],
          [8.8, 4],
        ]) {
          quad4(
            out,
            'stone',
            F.P(-0.6, y - 0.25, 0.04),
            F.P(0.6, y - 0.25, 0.04),
            F.P(0.6, y + h + 0.25, 0.04),
            F.P(-0.6, y + h + 0.25, 0.04),
            stone,
          );
          quad4(
            out,
            'glass',
            F.P(-0.36, y, 0.08),
            F.P(0.36, y, 0.08),
            F.P(0.36, y + h, 0.08),
            F.P(-0.36, y + h, 0.08),
            pane,
          );
        }
      }
    }
  }
  const walls = [
    // origin, along, span, exterior
    [[-33.7, -20.4], [0, 1], [-10.5, -2.5, 2.5, 10.5], 1, 6.4],
    [[30.3, -20.2], [0, -1], [-10.4, -2.5, 2.5, 10.4], 1, 6.4],
    [[-37.1, -44.6], [0, 1], [-7.8, -2.6, 2.6, 7.8], 1, 10.2],
    [[33.6, -44.4], [0, -1], [-7.8, -2.6, 2.6, 7.8], 1, 10.2],
    [[-1.6, -55.38], [-1, 0], [-22.8, -17.1, -11.4, -5.7, 0, 5.7, 11.4, 17.1, 22.8], 1, 26],
    [[-18.6, -20.4], [0, -1], [-11, -5.5, 0, 5.5, 11], 0, 14],
    [[15.3, -20.4], [0, 1], [-11, -5.5, 0, 5.5, 11], 0, 14],
    [[-1.05, -35.4], [1, 0], [-3.4, 0, 3.4], 0, 6],
  ];
  for (const [o, a, us, outside, half] of walls) {
    const F = facade(o, a);
    if (detail) {
      if (outside) course(out, F, -half, half, -2, 2.6, 0.14, detail);
      for (const y of outside ? [7.4, 15.9] : [15.9])
        course(out, F, -half, half, y, y + 0.4, 0.2, detail);
      for (const u of us) {
        cross(out, F, u, 8.8, 2.2, 4, detail, 1);
        if (detail > 1 || outside)
          cross(out, F, u, 3.6, 1.8, 2.8, Math.min(detail, outside ? 2 : 1), 1);
      }
    } else if (outside)
      quad4(
        out,
        'glass',
        F.P(us[0] - 1, 9, 0.06),
        F.P(us.at(-1) + 1, 9, 0.06),
        F.P(us.at(-1) + 1, 12.4, 0.06),
        F.P(us[0] - 1, 12.4, 0.06),
        stoneDark,
      );
  }
  if (detail < 2) return;
  for (const [F, us, drop] of [
    [facade([-33.7, -20.4], [0, 1]), [-9, -3, 3, 9], 1.6],
    [facade([30.3, -20.2], [0, -1]), [-9, -3, 3, 9], 1.6],
    [facade([-1.6, -55.38], [-1, 0]), [-18, -12, -6, 0, 6, 12, 18], 1.6],
  ])
    for (const u of us) {
      dormer(out, F, u, 18.4, -drop, 1.1, 1.5, detail);
      dormer(out, F, u + 2, 21.9, -drop - 2.65, 0.75, 1, detail);
    }
}

function forecourt(out, detail) {
  // Walk in front of the loggia with a step up from the drive that passes close by.
  if (!detail) return;
  const F = facade([0, 26.4], [1, 0]);
  for (const [a, b] of [
    [-24.4, -5.2],
    [2.2, 21.4],
  ]) {
    abox(out, 'paving', [a, -2, 23.9], [b, 1.62, 26.4], gravel, { bottom: false });
    fbox(out, 'stone', F, a, b, -2, 1.9, 0, 0.3, stone);
    fbox(out, 'stone', F, a, b, 2.45, 2.7, -0.05, 0.35, stone, { bottom: true });
    if (detail > 1)
      for (let u = a + 0.4; u < b; u += 1.1)
        fbox(out, 'stone', F, u - 0.12, u + 0.12, 1.9, 2.45, 0.05, 0.27, stone);
  }
  const n = detail > 1 ? 8 : 4,
    G = facade([0, 24], [1, 0]);
  for (let i = 0; i < n; i++)
    fbox(
      out,
      'stone',
      G,
      -5.2,
      2.2,
      -2,
      1.66 * (1 - i / n),
      (2.7 * i) / n,
      (2.7 * (i + 1)) / n,
      stone,
    );
}

function palace(out, detail) {
  bellTower(out, detail);
  smallTower(out, detail);
  frontRange(out, detail);
  stairTurrets(out, detail);
  northPavilion(out, detail);
  southBlock(out, detail);
  courtRanges(out, detail);
  forecourt(out, detail);
}
export function buildMaster(out) {
  palace(out, 2);
}
export function buildDistrict(out) {
  palace(out, 1);
}
export function buildSkyline(out) {
  palace(out, 0);
}
