/**
 * Durban City Hall, in meters: +Y up from the pavement, +Z the front on Farewell Square (west),
 * +X to the right of someone facing it (south). The plan is OpenStreetMap way 25636797, made
 * symmetrical; heights and bays are read from open photographs (reference-rights/open-review.md).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.86, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'roof', roughness: 0.7, metallic: 0.1 },
  sheet: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.72, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark timber windows',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.05,
  },
};

const STONE = rgb('cfc9bc');
const PALE = rgb('dcd7ca');
const PLINTH = rgb('aba698');
const COPPER = rgb('74a99b');
const DEEP = rgb('5d9184');
const HALL = rgb('a9b8a8');
const GREEN = rgb('4a7a5e');
const RED = rgb('ad4a3a');
const GREY = rgb('b9bfbc');
const PANE = rgb('39414a');
const SHADE = rgb('6b6860');
const DARK = rgb('3d3b38');
const FRAME = rgb('553a33');
const FLAT = rgb('a2aaa4');

const FOOT = -5.5; // the foundation reaches below the uneven open terrain
const CORNICE = 17.6;
const PARAPET = 19;

/** Right half of the plan from the middle of the front to the middle of the rear. */
const HALF = [
  [10, 43.1],
  [25.3, 43.1],
  [25.3, 49.7],
  [36.2, 49.7],
  [36.2, 38.5],
  [34.3, 38.5],
  [34.3, 25],
  [36.2, 25],
  [36.2, 11],
  [34.3, 11],
  [34.3, -23.4],
  [36.2, -23.4],
  [36.2, -36],
  [34.3, -36],
  [34.3, -49.6],
  [36.2, -49.6],
  [36.2, -60.5],
  [25, -60.5],
  [25, -59],
];
const RING = [...HALF, ...HALF.toReversed().map(([x, z]) => [-x, z])];

/** The plan pushed out (or in) by `d` along its right-angled corners. */
function grown(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length];
    const b = r[(i + 1) % r.length];
    const before = wallFace(a, p).normal;
    const after = wallFace(p, b).normal;
    return [p[0] + (before[0] + after[0]) * d, p[1] + (before[1] + after[1]) * d];
  });
}

/** Level surfaces over plans with inward corners, for a builder without its own `addCap`. */
function capped(out) {
  return {
    addQuad: (...a) => out.addQuad(...a),
    addTriangle: (...a) => out.addTriangle(...a),
    addConvexPolygon: (...a) => out.addConvexPolygon(...a),
    addCap(slot, ref, outer, holes, height, normal, _uv, color) {
      const points = [outer, ...holes].flat();
      const starts = [];
      let count = outer.length;
      for (const hole of holes) {
        starts.push(count);
        count += hole.length;
      }
      const ids = earcut(points.flat(), starts);
      for (let i = 0; i < ids.length; i += 3) {
        const [a, b, c] = ids.slice(i, i + 3).map((k) => points[k]);
        const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
        const p = (up === normal[1] > 0 ? [a, b, c] : [a, c, b]).map(([x, z]) => [
          x,
          height([x, z]),
          z,
        ]);
        out.addTriangle(
          slot,
          ref,
          p,
          normal,
          p.map((q) => [q[0], q[2]]),
          color,
        );
      }
      return true;
    },
  };
}

function pane(out, F, u, y0, width, height, color = PANE, d = 0.05) {
  quad4(
    out,
    'glass',
    F.P(u - width / 2, y0, d),
    F.P(u + width / 2, y0, d),
    F.P(u + width / 2, y0 + height, d),
    F.P(u - width / 2, y0 + height, d),
    color,
  );
}

/** A window as a dark face on a pale surround, both a little proud of the wall. */
function light(
  out,
  F,
  u,
  y0,
  width,
  height,
  { round = false, frame = 0.24, d = 0.07, steps = 8 } = {},
) {
  const face = (slot, half, low, spring, depth, color) => {
    const ring = [F.P(u - half, low, depth), F.P(u + half, low, depth)];
    if (round)
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI;
        ring.push(F.P(u + half * Math.cos(a), spring + half * Math.sin(a), depth));
      }
    else ring.push(F.P(u + half, spring, depth), F.P(u - half, spring, depth));
    fan(out, slot, ring, color);
  };
  const half = width / 2;
  const spring = y0 + height - (round ? half : 0);
  if (frame) face('trim', half + frame, y0 - frame, spring + (round ? 0 : frame), d, PALE);
  face('glass', half, y0, spring, frame ? d + 0.06 : d, PANE);
}

/** One bay of a street front: a ground-floor window, the tall main window, a small one above. */
function bay(out, F, u, detail) {
  if (detail === 0) {
    pane(out, F, u, 7.3, 2, 8.4);
    return;
  }
  if (detail === 1) {
    pane(out, F, u, 2.2, 1.8, 2.7);
    pane(out, F, u, 7.3, 1.9, 5.1);
    pane(out, F, u, 13.4, 1.7, 1.9);
    return;
  }
  light(out, F, u, 2.2, 1.7, 2.7);
  light(out, F, u, 7.4, 1.85, 5.1, { round: true, frame: 0.32 });
  fbox(out, 'trim', F, u - 1.3, u + 1.3, 6.95, 7.2, 0, 0.35, PALE);
  fbox(out, 'trim', F, u - 0.05, u + 0.05, 7.4, 12.2, 0.1, 0.2, PALE);
  fbox(out, 'trim', F, u - 0.9, u + 0.9, 10.2, 10.35, 0.1, 0.2, PALE);
  light(out, F, u, 13.6, 1.6, 1.7);
}

/** One bay between the portico and the corner: pairs of windows under a deep open gallery. */
function gallery(out, F, u, width, detail) {
  pane(out, F, u, 10.8, width - (detail ? 1.1 : 0), 4.6, DARK);
  if (!detail) return;
  for (const s of [-1, 1]) {
    if (detail > 1) {
      light(out, F, u + s * 1, 1.9, 1.05, 2.5, { frame: 0.18 });
      light(out, F, u + s * 1, 6.7, 1.05, 2.9, { frame: 0.18 });
    } else {
      pane(out, F, u + s * 1, 1.9, 1.1, 2.6);
      pane(out, F, u + s * 1, 6.7, 1.1, 2.9);
    }
  }
  fbox(out, 'trim', F, u - width / 2, u + width / 2, 10, 11.6, 0, 0.45, PALE);
}

function pilaster(out, F, u, width = 0.9) {
  fbox(out, 'trim', F, u - width / 2, u + width / 2, 6.6, 16.3, 0, 0.38, PALE);
}

/** A run of wall with `count` equal bays and pilasters between them. */
function wall(out, a, b, count, detail) {
  const F = wallFace(a, b);
  for (let i = 0; i < count; i++) bay(out, F, ((i + 0.5) * F.length) / count, detail);
  if (detail > 1)
    for (let i = 0; i <= count; i++)
      pilaster(out, F, Math.min(F.length - 0.6, Math.max(0.6, (i * F.length) / count)));
}

/** The projecting end of a front: one great arched window between pairs of columns. */
function pavilion(out, a, b, detail) {
  const F = wallFace(a, b);
  const u = F.length / 2;
  if (detail < 2) {
    pane(out, F, u, 7.3, 3, 8.4);
    if (detail)
      for (const s of [-1, 1])
        fbox(out, 'trim', F, u + s * 3.5 - 0.9, u + s * 3.5 + 0.9, 6.6, 16.3, 0, 0.6, PALE);
  } else {
    light(out, F, u, 7.3, 2.7, 4, { frame: 0.4 });
    light(out, F, u, 11.9, 2.7, 4.2, { round: true, frame: 0.4 });
    fbox(out, 'trim', F, u - 0.07, u + 0.07, 7.3, 16, 0.1, 0.24, PALE);
    for (const s of [-1, 1])
      for (const du of [2.75, 4.15]) {
        const [x, , z] = F.P(u + s * du, 0, 0.75);
        lathe(
          out,
          'trim',
          [x, z],
          [
            [6.6, 0.56, 0.56],
            [15.4, 0.43, 0.43],
            [15.6, 0.62, 0.62],
            [16.4, 0.68, 0.68],
          ],
          8,
          PALE,
          { capTop: false },
        );
      }
    fbox(out, 'stone', F, u - 4.95, u + 4.95, 0, 6.6, 0, 1.45, STONE);
    light(out, { P: (p, y, d = 0) => F.P(p, y, d + 1.45) }, u, 2, 2.2, 3, { frame: 0.35 });
    fbox(out, 'trim', F, u - 5.1, u + 5.1, 16.4, 17.9, 0, 1.6, PALE);
  }
  // The curved pediment over it.
  if (!detail) return;
  const steps = detail > 1 ? 8 : 3;
  const reach = detail > 1 ? 1.6 : 0.5;
  const at = (i) => {
    const t = -1 + (2 * i) / steps;
    return [u + 5.1 * t, PARAPET - 1.1 + 2.9 * Math.sqrt(Math.max(0, 1 - 0.92 * t * t)) - 0.6];
  };
  for (let i = 0; i < steps; i++) {
    const [ua, ya] = at(i);
    const [ub, yb] = at(i + 1);
    const y0 = 17.6;
    const [A, B, C, D] = [
      F.P(ua, y0, reach),
      F.P(ub, y0, reach),
      F.P(ub, yb, reach),
      F.P(ua, ya, reach),
    ];
    const [a0, b0, c0, d0] = [F.P(ua, y0, -3), F.P(ub, y0, -3), F.P(ub, yb, -3), F.P(ua, ya, -3)];
    quad4(out, 'stone', A, B, C, D, STONE);
    quad4(out, 'stone', b0, a0, d0, c0, STONE);
    quad4(out, 'trim', D, C, c0, d0, PALE);
    if (i === 0) quad4(out, 'stone', a0, A, D, d0, STONE);
    if (i === steps - 1) quad4(out, 'stone', B, b0, c0, C, STONE);
  }
}

/** A turret: an open arched stage with statues at its corners under a green copper dome. */
function turret(out, x, z, y, r, detail) {
  const sides = [6, 8, 16][detail];
  const h = r * 1.55;
  const w = r * 0.84;
  if (detail) {
    fbox(out, 'stone', facade([x - w, z + w], [1, 0]), 0, 2 * w, y, y + h, -2 * w, 0, STONE);
    for (let k = 0; k < 4; k++) {
      const angle = (k * Math.PI) / 2;
      const F = facade(
        [x + Math.sin(angle) * w, z + Math.cos(angle) * w],
        [Math.cos(angle), -Math.sin(angle)],
      );
      if (detail === 1) {
        pane(out, F, 0, y + 0.4, r * 0.8, h * 0.8, SHADE);
        continue;
      }
      light(out, F, 0, y + h * 0.12, r * 0.8, h * 0.8, { round: true, frame: r * 0.08, steps: 6 });
      const corner = angle + Math.PI / 4;
      lathe(
        out,
        'trim',
        [x + Math.sin(corner) * r * 1.28, z + Math.cos(corner) * r * 1.28],
        [
          [y, r * 0.24, r * 0.24],
          [y + h * 0.35, r * 0.22, r * 0.22],
          [y + h * 0.82, r * 0.12, r * 0.12],
          [y + h * 0.98, r * 0.05, r * 0.05],
        ],
        6,
        PALE,
      );
    }
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y + h, r * 1.2, r * 1.2],
        [y + h + r * 0.22, r * 1.2, r * 1.2],
      ],
      sides,
      PALE,
      { capBottom: true, rotation: Math.PI / sides },
    );
  } else
    lathe(
      out,
      'stone',
      [x, z],
      [
        [y, r, r],
        [y + h, r, r],
      ],
      sides,
      STONE,
      { capTop: false },
    );
  const d = y + h + (detail ? r * 0.22 : 0);
  dome(out, x, z, d, r, r * 0.95, sides, detail, 0.12);
  if (detail)
    lathe(
      out,
      'copper',
      [x, z],
      [
        [d + r * 0.9, r * 0.24, r * 0.24],
        [d + r * 1.25, r * 0.18, r * 0.18],
        [d + r * 1.8, 0, 0],
      ],
      6,
      DEEP,
    );
}

/** A ribbed dome: alternate gores in two tones of verdigris. */
function dome(out, x, z, y, r, h, sides, detail, stilt = 0) {
  const rings = detail > 1 && r > 5 ? 9 : [2, 3, 5][detail];
  const layers = [[y, r]];
  for (let i = 0; i <= rings; i++) {
    const a = ((i / rings) * Math.PI * 0.94) / 2;
    layers.push([y + h * stilt + h * (1 - stilt) * Math.sin(a), r * Math.cos(a)]);
  }
  const p = ([ly, lr], i) => {
    const a = (i / sides) * Math.PI * 2;
    return [x + lr * Math.cos(a), ly, z + lr * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < sides; i++) {
      const color = detail && i % 2 ? DEEP : COPPER;
      const [l, u] = [layers[j], layers[j + 1]];
      quad4(out, 'copper', p(l, i), p(u, i), p(u, i + 1), p(l, i + 1), color);
    }
  const top = layers.at(-1);
  for (let i = 1; i + 1 < sides; i++)
    tri(out, 'copper', p(top, 0), p(top, i + 1), p(top, i), COPPER);
}

/** The drum and great dome behind the portico. */
function tower(out, detail) {
  const at = [0, 38.6];
  const sides = [10, 16, 32][detail];
  if (!detail) {
    lathe(
      out,
      'stone',
      at,
      [
        [17, 8.9, 8.9],
        [24.6, 8.9, 8.9],
      ],
      sides,
      STONE,
    );
    lathe(
      out,
      'glass',
      at,
      [
        [24.6, 7.7, 7.7],
        [31.6, 7.7, 7.7],
      ],
      sides,
      SHADE,
      { capTop: false },
    );
    lathe(
      out,
      'trim',
      at,
      [
        [31.6, 9.4, 9.4],
        [33.4, 9.4, 9.4],
      ],
      sides,
      PALE,
      { capBottom: true },
    );
    lathe(
      out,
      'stone',
      at,
      [
        [33.4, 7.3, 7.3],
        [37.9, 7.3, 7.3],
      ],
      sides,
      STONE,
      { capTop: false },
    );
    dome(out, ...at, 37.9, 6.8, 7.5, sides, 1, 0.12);
    lathe(
      out,
      'copper',
      at,
      [
        [44.9, 1.5, 1.5],
        [47.9, 1.5, 1.5],
        [49.6, 0, 0],
      ],
      6,
      COPPER,
    );
    return;
  }
  lathe(
    out,
    'stone',
    at,
    [
      [17, 8.9, 8.9],
      [24.2, 8.9, 8.9],
    ],
    sides,
    STONE,
    { capTop: false },
  );
  lathe(
    out,
    'trim',
    at,
    [
      [24.2, 9.5, 9.5],
      [25, 9.5, 9.5],
    ],
    sides,
    PALE,
    { capBottom: true },
  );
  lathe(
    out,
    'stone',
    at,
    [
      [25, 7.7, 7.7],
      [31.4, 7.7, 7.7],
    ],
    sides,
    STONE,
    { capTop: false },
  );
  lathe(
    out,
    'trim',
    at,
    [
      [31.4, 9.2, 9.2],
      [32, 9.7, 9.7],
      [32.4, 9.7, 9.7],
    ],
    sides,
    PALE,
    { capBottom: true },
  );
  lathe(
    out,
    'trim',
    at,
    [
      [32.4, 9.2, 9.2],
      [33.5, 9.2, 9.2],
    ],
    sides,
    PALE,
  );
  lathe(
    out,
    'stone',
    at,
    [
      [33.5, 7.2, 7.2],
      [37.2, 7.2, 7.2],
    ],
    sides,
    STONE,
    { capTop: false },
  );
  lathe(
    out,
    'trim',
    at,
    [
      [37.2, 7.7, 7.7],
      [37.9, 7.7, 7.7],
    ],
    sides,
    PALE,
    { capBottom: true },
  );
  dome(out, ...at, 37.9, 6.8, 7.5, sides, detail, 0.12);
  lathe(
    out,
    'trim',
    at,
    [
      [44.7, 1.8, 1.8],
      [45.2, 1.8, 1.8],
    ],
    12,
    DARK,
    { capBottom: true },
  );
  lathe(
    out,
    'glass',
    at,
    [
      [45.2, 1.25, 1.25],
      [47.2, 1.25, 1.25],
    ],
    8,
    rgb('7a4a35'),
    { capTop: false },
  );
  lathe(
    out,
    'copper',
    at,
    [
      [47.2, 1.65, 1.65],
      [48.3, 1, 1],
      [48.8, 0.2, 0.2],
      [49.9, 0, 0],
    ],
    12,
    COPPER,
    { capBottom: true },
  );
  const bays = detail > 1 ? 16 : 10;
  for (let k = 0; k < bays; k++) {
    const a = (k * 2 * Math.PI) / bays;
    const frame = (angle, r) =>
      facade(
        [at[0] + Math.sin(angle) * r, at[1] + Math.cos(angle) * r],
        [Math.cos(angle), -Math.sin(angle)],
      );
    const r = (radius) => radius * Math.cos(Math.PI / sides);
    pane(out, frame(a, r(7.7)), 0, 26, 1.35, 4.2, FRAME, 0.12);
    pane(out, frame(a, r(7.2)), 0, 34.2, 1, 2.2, PANE, 0.14);
    if (detail > 1) {
      pane(out, frame(a, r(8.9)), 0, 20.2, 1, 1.9, PANE, 0.1);
      const b = a + Math.PI / bays;
      for (const da of [-0.055, 0.055]) {
        const [x, z] = [at[0] + Math.sin(b + da) * 8.65, at[1] + Math.cos(b + da) * 8.65];
        lathe(
          out,
          'trim',
          [x, z],
          [
            [25, 0.38, 0.38],
            [30.7, 0.32, 0.32],
            [31.4, 0.46, 0.46],
          ],
          6,
          PALE,
          { capTop: false },
        );
      }
    } else {
      const F = frame(a + Math.PI / bays, 7.7);
      fbox(out, 'trim', F, -0.6, 0.6, 25, 31.4, 0, 1.1, PALE);
    }
  }
}

/** The pedimented portico on Farewell Square with its porch for carriages. */
function portico(out, detail) {
  const box = (slot, x0, x1, y0, y1, z0, z1, color) =>
    fbox(out, slot, facade([x0, z1], [1, 0]), 0, x1 - x0, y0, y1, z0 - z1, 0, color);
  box('stone', -10, 10, 0, 6.6, 42.5, 51.4, STONE);
  box('stone', -10, 10, 6.6, 17.2, 42.5, 47.4, STONE);
  const back = facade([-10, 47.4], [1, 0]);
  if (!detail) pane(out, back, 10, 7.4, 13, 9, DARK);
  if (detail) for (const u of [4.8, 7.4, 10, 12.6, 15.2]) pane(out, back, u, 7.4, 1.7, 7.8, DARK);
  for (const s of [-1, 1])
    box('stone', s < 0 ? -10 : 8, s < 0 ? -8 : 10, 6.6, 17.2, 47.4, 51.2, STONE);
  box('trim', -10.4, 10.4, 17.2, 19.2, 42.5, 51.9, PALE);
  const apex = 23.6;
  const roof = [
    [-10.9, 19.2],
    [10.9, 19.2],
    [0, apex + 0.5],
  ];
  const [zf, zb] = [52.2, 44];
  tri(out, 'trim', [roof[0][0], 19.2, zf], [roof[1][0], 19.2, zf], [0, apex + 0.5, zf], PALE);
  tri(
    out,
    'stone',
    [-9.1, 19.55, zf + 0.05],
    [9.1, 19.55, zf + 0.05],
    [0, apex - 0.35, zf + 0.05],
    rgb('a8a294'),
  );
  tri(out, 'trim', [roof[1][0], 19.2, zb], [roof[0][0], 19.2, zb], [0, apex + 0.5, zb], PALE);
  quad4(
    out,
    'copper',
    [10.9, 19.2, zf],
    [10.9, 19.2, zb],
    [0, apex + 0.5, zb],
    [0, apex + 0.5, zf],
    GREEN,
  );
  quad4(
    out,
    'copper',
    [-10.9, 19.2, zb],
    [-10.9, 19.2, zf],
    [0, apex + 0.5, zf],
    [0, apex + 0.5, zb],
    GREEN,
  );
  quad4(
    out,
    'trim',
    [-10.9, 19.2, zb],
    [10.9, 19.2, zb],
    [10.9, 19.2, zf],
    [-10.9, 19.2, zf],
    PALE,
  );
  const columns = detail ? [-7.1, -5.7, -2.1, 2.1, 5.7, 7.1] : [-6.4, 0, 6.4];
  for (const x of columns)
    if (detail > 1)
      lathe(
        out,
        'trim',
        [x, 50.5],
        [
          [6.6, 0.75, 0.75],
          [7.3, 0.75, 0.75],
          [7.3, 0.58, 0.58],
          [16, 0.5, 0.5],
          [16.2, 0.72, 0.72],
          [17.2, 0.8, 0.8],
        ],
        14,
        PALE,
      );
    else box('trim', x - 0.6, x + 0.6, 6.6, 17.2, 49.9, 51.1, PALE);
  // The porch: a flat green roof behind a balustrade, on piers and pairs of columns.
  box('trim', -6.9, 6.9, 5.6, 6.9, 51.4, 58.4, PALE);
  box('copper', -6.3, 6.3, 6.9, 6.98, 51.4, 57.8, GREEN);
  if (detail) {
    box('trim', -6.9, 6.9, 6.9, 7.8, 58.05, 58.4, PALE);
    for (const s of [-1, 1])
      box('trim', s < 0 ? -6.9 : 6.55, s < 0 ? -6.55 : 6.9, 6.9, 7.8, 51.4, 58.05, PALE);
  }
  for (const x of detail ? [-6.3, -4.9, -1.9, 1.9, 4.9, 6.3] : [-6, 6])
    if (detail > 1)
      lathe(
        out,
        'trim',
        [x, 57.7],
        [
          [1.5, 0.5, 0.5],
          [2, 0.42, 0.42],
          [5.1, 0.38, 0.38],
          [5.6, 0.55, 0.55],
        ],
        10,
        PALE,
      );
    else box('trim', x - 0.45, x + 0.45, 1.5, 5.6, 57.2, 58.1, PALE);
  pane(out, facade([-10, 51.4], [1, 0]), 10, 1.7, 9, 3.7, DARK);
  for (let i = 0; i < (detail ? 5 : 1); i++) {
    const n = detail ? 5 : 1;
    box('base', -6.9, 6.9, FOOT, 1.5 - (i * 1.5) / n, 51.4, 58.5 + (i * 2.2) / n, PLINTH);
  }
  // Two small turrets at the outer corners of the block, and the group on the pediment.
  if (detail)
    for (const s of [-1, 1]) {
      const F = facade([s * 8.5 - 1.5, 51.6], [1, 0]);
      fbox(out, 'stone', F, 0, 3, 19.2, 21.6, -3, 0, STONE);
      turret(out, s * 8.5, 50.1, 21.6, 1.6, 1);
    }
  if (detail)
    lathe(
      out,
      'trim',
      [0, 51.2],
      [
        [apex, 1.5, 0.6],
        [apex + 1.2, 1.2, 0.5],
        [apex + 2.1, 0.4, 0.3],
        [apex + 2.7, 0.15, 0.15],
      ],
      8,
      PALE,
    );
}

function building(out, detail) {
  const o = capped(out);
  if (detail) {
    extrude(o, 'base', grown(RING, 0.35), FOOT, 1.2, PLINTH);
    extrude(o, 'stone', RING, 1.2, CORNICE, STONE, { topSlot: 'sheet', topColor: FLAT });
    if (detail > 1) extrude(o, 'trim', grown(RING, 0.42), 5.9, 6.6, PALE, { bottom: true });
    const inner = grown(RING, -0.6);
    extrude(o, 'trim', grown(RING, 0.75), 16.4, CORNICE, PALE, { bottom: true, holes: [inner] });
    extrude(o, 'trim', grown(RING, 0.1), CORNICE, PARAPET, PALE, { holes: [inner] });
  } else {
    extrude(o, 'stone', RING, FOOT, 16.4, STONE, { top: false });
    extrude(o, 'trim', grown(RING, 0.6), 16.4, 18.6, PALE, { topSlot: 'sheet', topColor: FLAT });
  }
  // The lean-to roof around the great hall is green.
  const lean = detail ? CORNICE + 0.08 : 18.68;
  quad4(
    out,
    'sheet',
    [-33.4, lean, 42.4],
    [33.4, lean, 42.4],
    [33.4, lean, 12],
    [-33.4, lean, 12],
    GREEN,
  );

  const r = outwardRing(RING);
  for (let i = 0; i < r.length; i++) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    const long = Math.abs(a[0] - b[0]) < 0.01;
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (length < 3) continue;
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!long && Math.abs(middle[0]) < 0.1 && middle[1] > 0) continue; // behind the portico
    const end = long ? Math.abs(middle[0]) > 36 : Math.abs(middle[0]) > 26;
    if (end) pavilion(out, a, b, detail);
    else if (!long && middle[1] > 0) {
      const face = wallFace(a, b);
      for (let k = 0; k < (detail ? 3 : 1); k++) {
        const width = detail ? length / 3 : length;
        gallery(out, face, (k + 0.5) * width, width, detail);
      }
    } else if (length > 10) wall(out, a, b, Math.round(length / 4.7), detail);
    else if (detail) bay(out, wallFace(a, b), length / 2, detail);
  }

  // Set-back attic with half-round windows behind the front.
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-25, -10] : [10, 25];
    const F = facade([x0, 42.2], [1, 0]);
    fbox(out, 'stone', F, 0, x1 - x0, CORNICE, 21.6, -5, 0, STONE);
    if (detail)
      for (let k = 0; k < 3; k++)
        light(out, F, k * 5 + 2.5, 19.2, 2.8, 1.8, { round: true, frame: detail > 1 ? 0.25 : 0 });
    if (detail > 1) fbox(out, 'trim', F, 0, 15, 21.6, 22.5, -0.4, 0.15, PALE);
  }

  // Corner turrets, front and rear.
  for (const s of [-1, 1])
    for (const z of [44.1, -55]) {
      const F = facade([s * 30.7 - 4, z + 4], [1, 0]);
      fbox(out, 'stone', F, 0, 8, CORNICE, 21.8, -8, 0, STONE);
      if (detail > 1)
        fbox(out, 'trim', F, -0.35, 8.35, 21.5, 22.2, -8.35, 0.35, PALE, { bottom: true });
      turret(out, s * 30.7, z, detail > 1 ? 22.2 : 21.8, 3.35, detail);
    }

  // Statue groups over the side pavilions.
  if (detail)
    for (const s of [-1, 1])
      for (const z of [18, -29.7]) {
        const F = facade([s * 35.4, z], [0, -s]);
        fbox(out, 'trim', F, -2.4, 2.4, PARAPET, 22.4, -1.6, 0, PALE);
        lathe(
          out,
          'trim',
          [s * 34.6, z],
          [
            [22.4, 0.9, 0.9],
            [23.6, 0.7, 0.7],
            [24.6, 0.35, 0.35],
            [25.2, 0.15, 0.15],
          ],
          6,
          PALE,
        );
      }

  // Roofs behind the parapet: the great hall across the front, then the two rear blocks.
  const roofs = [
    [[-27, 26.5], [27, 26.5], 21, 20.5, 27, HALL],
    [[-22, -2], [-22, -34], 15, 17.6, 22.4, GREY],
    [[22, -2], [22, -50], 17, 17.6, 22.2, GREY],
    [[-22, -38], [-22, -52], 15, 17.6, 21.4, HALL],
    [[-9, -12], [3, -12], 12, 19, 22.6, RED],
  ];
  for (const [a, b, width, eave, ridge, color] of roofs) {
    const F = wallFace(a, b);
    const half = width / 2;
    if (!detail) {
      const p = (u, y, d) => F.P(u, y, d);
      const L = F.length;
      quad4(
        out,
        'sheet',
        p(0, eave, half),
        p(L, eave, half),
        p(L, ridge, 0),
        p(0, ridge, 0),
        color,
      );
      quad4(
        out,
        'sheet',
        p(L, eave, -half),
        p(0, eave, -half),
        p(0, ridge, 0),
        p(L, ridge, 0),
        color,
      );
      tri(out, 'stone', p(0, eave, -half), p(0, eave, half), p(0, ridge, 0), STONE);
      tri(out, 'stone', p(L, eave, half), p(L, eave, -half), p(L, ridge, 0), STONE);
      quad4(
        out,
        'stone',
        p(0, 17, half),
        p(L, 17, half),
        p(L, eave, half),
        p(0, eave, half),
        STONE,
      );
      quad4(
        out,
        'stone',
        p(L, 17, -half),
        p(0, 17, -half),
        p(0, eave, -half),
        p(L, eave, -half),
        STONE,
      );
      quad4(
        out,
        'stone',
        p(0, 17, -half),
        p(0, 17, half),
        p(0, eave, half),
        p(0, eave, -half),
        STONE,
      );
      quad4(
        out,
        'stone',
        p(L, 17, half),
        p(L, 17, -half),
        p(L, eave, -half),
        p(L, eave, half),
        STONE,
      );
      continue;
    }
    fbox(out, 'stone', F, 0, F.length, 17, eave, -half, half, STONE);
    gableRoof(out, 'sheet', a, b, width, eave, ridge, color, { overhang: 0.3 });
    const p = (u, y, d) => F.P(u, y, d);
    const L = F.length;
    tri(out, 'stone', p(0, eave, -half), p(0, eave, half), p(0, ridge, 0), STONE);
    tri(out, 'stone', p(L, eave, half), p(L, eave, -half), p(L, ridge, 0), STONE);
  }
  tower(out, detail);
  portico(out, detail);
}

export const buildSkyline = layered((out) => building(out, 0), { over: ['window', 'glass'] });
export const buildDistrict = layered((out) => building(out, 1), { over: ['window', 'glass'] });
export const buildMaster = layered((out) => building(out, 2), { over: ['window', 'glass'] });
