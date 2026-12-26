/**
 * Dragon Palace Temple, Kamptee near Nagpur, from three open photographs: a white lower hall with dark
 * horseshoe arches, a glazed upper hall behind a balcony, wide stairs on three sides, and a pale metal
 * roof whose low hipped skirt carries two crossing gables with leaning fronts.
 *
 * Meters. +Z faces the entrance path (east-southeast), +X runs north-northeast. The origin is the
 * middle of the mapped main rectangle at ground level. Heights and depths were solved from two
 * photographs together with the mapped outline.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.08, roughness: 0.5 },
  concrete: { slot: 'trim', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  dark: { slot: 'trim', graph: 'metal_painted', metallic: 0.05, roughness: 0.62 },
  step: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.78 },
  stele: { slot: 'trim', graph: 'stone_granite', metallic: 0, roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.35 },
};

const white = rgb('e8e5da'),
  cream = rgb('dcd6c5'),
  soffit = rgb('dad9ce'),
  sheet = rgb('a3b8bd'),
  sheetLight = rgb('b0c3c7'),
  seam = rgb('8da4ab'),
  ink = rgb('3b3636'),
  glass = rgb('4a5b76'),
  glassLow = rgb('57786a'),
  mesh = rgb('8c7f66'),
  frame = rgb('d9dccf'),
  tread = rgb('cfc7b4'),
  strip = rgb('6b6a64'),
  granite = rgb('b3aead'),
  glow = rgb('b98d3e');

const FOOT = -1.4;
const X = 16,
  Z = 23.6; // balcony, as mapped
const WX = 15.3,
  WZ = 22.95, // lower wall
  HX = 12.5,
  HZ = 19.5; // upper hall
const DECK = 5.36,
  UNDER = 4.52,
  EAVE = 9.0,
  LIP = 8.44,
  SKIRT = 11.88,
  RIDGE = 17.3;
const EX = 16.4,
  EZ = 24,
  GX = 7,
  GZ = 15.1, // where the skirt meets the gables
  CROSS = 6;

const flip = (points) => points.slice().reverse();

/** Sheet with a lit top and a pale underside `t` below; the points run counterclockwise from above. */
function sheetFace(out, points, t, edges = []) {
  fan(out, 'roof', points, sheet);
  const low = points.map(([x, y, z]) => [x, y - t, z]);
  fan(out, 'white', flip(low), soffit);
  for (const i of edges) {
    const j = (i + 1) % points.length;
    quad4(out, 'white', low[i], low[j], points[j], points[i], white);
  }
}

/** Raised seams across a roof plane, from the line a0-a1 to the line b0-b1. */
function seams(out, a0, a1, b0, b1, count, detail) {
  if (detail < 2) return;
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
    w = 0.035 / Math.hypot(...a0.map((v, k) => a1[k] - v));
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const p = [mix(a0, a1, t - w), mix(a0, a1, t + w), mix(b0, b1, t + w), mix(b0, b1, t - w)].map(
      ([x, y, z]) => [x, y + 0.055, z],
    );
    quad4(out, 'roof', ...p, seam);
  }
}

function roof(out, detail) {
  // Low hipped skirt with its lip, ceiling and hip lines.
  const eave = [
      [EX, EZ],
      [EX, -EZ],
      [-EX, -EZ],
      [-EX, EZ],
    ],
    inner = [
      [GX, GZ],
      [GX, -GZ],
      [-GX, -GZ],
      [-GX, GZ],
    ],
    hall = [
      [HX - 0.4, HZ - 0.4],
      [HX - 0.4, -HZ + 0.4],
      [-HX + 0.4, -HZ + 0.4],
      [-HX + 0.4, HZ - 0.4],
    ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      up = (p, y) => [p[0], y, p[1]];
    quad4(
      out,
      'roof',
      up(eave[i], EAVE),
      up(eave[j], EAVE),
      up(inner[j], SKIRT),
      up(inner[i], SKIRT),
      i % 2 ? sheet : sheetLight,
    );
    quad4(
      out,
      'concrete',
      up(eave[i], LIP),
      up(eave[j], LIP),
      up(eave[j], EAVE),
      up(eave[i], EAVE),
      cream,
    );
    quad4(
      out,
      'white',
      up(eave[j], LIP),
      up(eave[i], LIP),
      up(hall[i], 9.35),
      up(hall[j], 9.35),
      soffit,
    );
    // Seams run straight up each side; the hip corners get shorter ones.
    const long = i % 2 === 0,
      half = long ? EZ : EX,
      core = long ? GZ : GX,
      out0 = long ? EX : EZ,
      in0 = long ? GX : GZ;
    if (detail > 1) {
      const n = long ? 34 : 24;
      for (let k = 1; k < n; k++) {
        const v = -half + (2 * half * k) / n,
          t = Math.min(1, (half - Math.abs(v)) / (half - core)),
          d = out0 + (in0 - out0) * t,
          y = EAVE + (SKIRT - EAVE) * t;
        const p = (q, dist, h) =>
          i === 0 ? [dist, h, q] : i === 1 ? [q, h, -dist] : i === 2 ? [-dist, h, q] : [q, h, dist];
        const a = p(v - 0.04, out0, EAVE + 0.05),
          b = p(v + 0.04, out0, EAVE + 0.05),
          c = p(v + 0.04, d, y + 0.05),
          e = p(v - 0.04, d, y + 0.05);
        const swap = i === 0 || i === 1;
        quad4(out, 'roof', ...(swap ? [b, a, e, c] : [a, b, c, e]), seam);
      }
    }
  }
  // Main gable along Z with leaning ends, cut by the cross gable along X.
  const tipZ = 17.1,
    baseZ = GZ + 0.35,
    tipX = 8.65,
    baseX = GX + 0.45;
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      const face = [
        [s * GX, SKIRT - 0.02, q * baseZ],
        [s * GX, SKIRT - 0.02, q * CROSS],
        [0, RIDGE, 0],
        [0, RIDGE, q * tipZ],
      ];
      sheetFace(out, s * q > 0 ? face : flip(face), 0.38, [3]);
      seams(
        out,
        s * q > 0 ? face[0] : face[1],
        s * q > 0 ? face[1] : face[0],
        s * q > 0 ? [0, RIDGE, q * tipZ] : [0, RIDGE, 0],
        s * q > 0 ? [0, RIDGE, 0] : [0, RIDGE, q * tipZ],
        12,
        detail,
      );
      const cross = [
        [s * GX, SKIRT - 0.02, q * CROSS],
        [s * baseX, SKIRT - 0.02, q * CROSS],
        [s * tipX, RIDGE, 0],
        [0, RIDGE, 0],
      ];
      sheetFace(out, s * q > 0 ? cross : flip(cross), 0.38, [1]);
      if (detail > 1)
        for (let k = 1; k < 9; k++) {
          // Seams of the cross roof run down from its ridge and end in the valley.
          const x = (k / 9) * tipX,
            t = Math.min(1, x / GX),
            z = q * CROSS * t,
            y = RIDGE - (RIDGE - SKIRT) * t + 0.055;
          const a = [s * (x - 0.035), RIDGE + 0.055, 0],
            b = [s * (x + 0.035), RIDGE + 0.055, 0],
            c = [s * (x + 0.035), y, z],
            e = [s * (x - 0.035), y, z];
          quad4(out, 'roof', ...(s * q > 0 ? [a, e, c, b] : [b, c, e, a]), seam);
        }
    }
  // Ridge caps keep the four planes closed along the top.
  abox(out, 'roof', [-0.14, RIDGE - 0.16, -tipZ], [0.14, RIDGE + 0.07, tipZ], sheetLight);
  if (detail)
    abox(out, 'roof', [-tipX, RIDGE - 0.16, -0.14], [tipX, RIDGE + 0.06, 0.14], sheetLight);
  gableEnd(out, facade([0, GZ - 0.1], [1, 0]), GX, detail);
  gableEnd(out, facade([0, -GZ + 0.1], [-1, 0]), GX, detail);
  gableEnd(out, facade([GX - 0.05, 0], [0, -1]), CROSS, detail);
  gableEnd(out, facade([-GX + 0.05, 0], [0, 1]), CROSS, detail);
}

/** Recessed gable wall with a five-sided middle panel and a triangle on each side. */
function gableEnd(out, F, half, detail) {
  const base = SKIRT - 0.5,
    top = RIDGE - 0.3,
    k = half / 7;
  fan(out, 'white', [F.P(-half, base + 0.1, 0), F.P(half, base + 0.1, 0), F.P(0, top, 0)], white);
  const pane = (points) =>
    fan(
      out,
      'glass',
      points.map(([u, y]) => F.P(u * k, y, 0.06)),
      mesh,
    );
  const low = SKIRT + 0.06;
  pane([
    [-1.95, low],
    [1.95, low],
    [1.95, 14.2],
    [0, 15.75],
    [-1.95, 14.2],
  ]);
  for (const s of [-1, 1]) {
    const p = [
      [2.5 * s, low],
      [5.05 * s, low],
      [2.5 * s, 13.8],
    ];
    pane(s > 0 ? p : flip(p));
  }
  if (detail > 1)
    fbox(out, 'white', F, -1.95 * k, 1.95 * k, 14.1, 14.2, 0.05, 0.12, white, { bottom: true });
}

/** Lower hall with arches, balcony, upper hall with tall windows and flaring fins. */
function halls(out, detail) {
  abox(out, 'white', [-WX, FOOT, -WZ], [WX, UNDER, WZ], white, { bottom: false });
  abox(out, 'concrete', [-X, UNDER, -Z], [X, DECK, Z], cream);
  abox(out, 'white', [-HX, DECK - 0.1, -HZ], [HX, 9.5, HZ], white, { bottom: false });
  const sides = [
    {
      F: facade([0, 0], [1, 0]),
      wall: WZ,
      hall: HZ,
      half: WX,
      bays: [-9.1, -4.55, 0, 4.55, 9.1],
      arches: [-9.35, -4.75, 4.75, 9.35],
      small: 13.5,
      end: HX,
      front: true,
    },
    { F: facade([0, 0], [0, -1]), wall: WX, hall: HX, half: WZ, long: true },
    {
      F: facade([0, 0], [-1, 0]),
      wall: WZ,
      hall: HZ,
      half: WX,
      bays: [-9.1, -4.55, 0, 4.55, 9.1],
      arches: [-9.35, -4.75, 0, 4.75, 9.35],
      small: 13.5,
      end: HX,
    },
    { F: facade([0, 0], [0, 1]), wall: WX, hall: HX, half: WZ, long: true },
  ];
  for (const s of sides) {
    if (s.long) {
      s.bays = [-17.75, -13.2, -8.8, -4.4, 0, 4.4, 8.8, 13.2, 17.75];
      s.arches = [-17.1, -12.7, -8.2, 8.2, 12.7, 17.1];
      s.small = 20.9;
      s.end = HZ;
    }
    const { F } = s;
    for (const u of s.arches) arch(out, F, u, s.wall, false, detail);
    if (detail) for (const q of [-1, 1]) arch(out, F, q * s.small, s.wall, true, detail);
    for (const u of s.bays) {
      const w = s.long && Math.abs(u) > 17 ? 1.7 : s.long ? 1.4 : 1.88;
      const door = s.front && u === 0;
      quad4(
        out,
        'glass',
        F.P(u - w, DECK + 0.02, s.hall + 0.05),
        F.P(u + w, DECK + 0.02, s.hall + 0.05),
        F.P(u + w, 9.15, s.hall + 0.05),
        F.P(u - w, 9.15, s.hall + 0.05),
        glass,
      );
      if (detail > 1) {
        fbox(out, 'white', F, u - w, u + w, 7.72, 7.84, s.hall + 0.04, s.hall + 0.12, frame);
        if (!door)
          fbox(out, 'white', F, u - 0.05, u + 0.05, DECK, 9.2, s.hall + 0.04, s.hall + 0.1, frame);
      }
      if (door && detail) {
        // The lit shrine seen through the open door.
        const p = (a, b, y0, y1, d, color) =>
          quad4(out, 'glass', F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
        p(-1.15, 1.15, DECK + 0.03, 6.75, s.hall + 0.09, glow);
      }
    }
    // Fins between the windows widen towards the eaves.
    for (let i = 0; i <= s.bays.length; i++) {
      const u =
        i === 0
          ? s.long
            ? null
            : -11.75
          : i === s.bays.length
            ? s.long
              ? null
              : 11.75
            : (s.bays[i - 1] + s.bays[i]) / 2;
      if (u === null) continue;
      const w = s.long ? 0.72 : i === 0 || i === s.bays.length ? 0.68 : 0.36;
      fin(out, F, u, w, s.hall, detail);
    }
  }
  for (const x of [-HX, HX])
    for (const z of [-HZ, HZ])
      abox(out, 'white', [x - 0.22, DECK, z - 0.22], [x + 0.22, 9.3, z + 0.22], white, {
        bottom: false,
      });
}

function fin(out, F, u, w, d, detail) {
  if (!detail) return;
  const a = [F.P(u - w, DECK, d + 0.16), F.P(u + w, DECK, d + 0.16)],
    b = [F.P(u - w, 9.3, d + 0.16), F.P(u + w, 9.3, d + 0.16)],
    c = [F.P(u - w, 8.93, d + 1.55), F.P(u + w, 8.93, d + 1.55)],
    e = [F.P(u - w, DECK, d), F.P(u + w, DECK, d)],
    g = [F.P(u - w, 9.3, d), F.P(u + w, 9.3, d)];
  quad4(out, 'white', a[0], a[1], c[1], c[0], white);
  tri(out, 'white', a[1], b[1], c[1], white);
  tri(out, 'white', b[0], a[0], c[0], white);
  quad4(out, 'white', e[0], a[0], b[0], g[0], white);
  quad4(out, 'white', a[1], e[1], g[1], b[1], white);
}

/** Horseshoe arch: dark stone band with a finial and spreading feet around green panes. */
function arch(out, F, u, d, small, detail, open = false) {
  const k = small ? 0.56 : 1,
    base = small ? 1.72 : 0.62,
    outer = small
      ? [
          [-1.02, 0],
          [1.02, 0],
          [0.92, 0.32],
          [0.95, 0.75],
          [0.72, 1.25],
          [0, 1.62],
          [-0.72, 1.25],
          [-0.95, 0.75],
          [-0.92, 0.32],
        ]
      : [
          [-2.05, 0],
          [2.05, 0],
          [1.68, 0.3],
          [1.86, 1.15],
          [1.72, 2.0],
          [1.05, 2.85],
          [0, 3.2],
          [-1.05, 2.85],
          [-1.72, 2.0],
          [-1.86, 1.15],
          [-1.68, 0.3],
        ];
  const top = small ? 1.62 : 3.2;
  const at = (points, lift) => points.map(([x, y]) => F.P(u + x, base + y, d + lift));
  // The outline has hollows at the feet, so it is filled from its middle.
  const fill = (slot, points, lift, color) => {
    const ring = at(points, lift),
      middle = F.P(u, base + top * 0.45, d + lift);
    ring.forEach((p, i) => tri(out, slot, middle, p, ring[(i + 1) % ring.length], color));
  };
  if (!detail) {
    fan(
      out,
      'dark',
      at(
        [
          [-1.75, 0],
          [1.75, 0],
          [1.75, 2],
          [0, 3.2],
          [-1.75, 2],
        ],
        0.05,
      ),
      rgb('475049'),
    );
    return;
  }
  const shape = detail > 1 ? outer : outer.filter((_, i) => !small || i % 2 === 0 || i === 1);
  fill('dark', shape, 0.07, ink);
  const inner = shape.map(([x, y]) => [
    x * (small ? 0.72 : 0.78),
    y < 0.01 ? 0.12 : Math.max(0.12, 0.05 + y * (small ? 0.86 : 0.9)),
  ]);
  fill('glass', inner, 0.13, open ? ink : glassLow);
  if (detail < 2) return;
  fbox(
    out,
    'dark',
    F,
    u - 0.16 * (k + 0.35),
    u + 0.16 * (k + 0.35),
    base + top - 0.1,
    base + top + 0.52 * (k + 0.1),
    d,
    d + 0.12,
    ink,
  );
  if (small || open) return;
  // Window bars on the lower pane.
  for (const x of [-0.48, 0.48])
    fbox(
      out,
      'dark',
      F,
      u + x - 0.035,
      u + x + 0.035,
      base + 1.05,
      base + 2.35,
      d + 0.12,
      d + 0.17,
      ink,
    );
  fbox(out, 'dark', F, u - 1.35, u + 1.35, base + 1.0, base + 1.07, d + 0.12, d + 0.17, ink);
}

/** Dark rail of posts and three bars between two points of equal or different height. */
function rail(out, p, q, detail, pitch = 2.5) {
  const L = Math.hypot(q[0] - p[0], q[2] - p[2]),
    F = facade([p[0], p[2]], [q[0] - p[0], q[2] - p[2]]),
    y = (u) => p[1] + ((q[1] - p[1]) * u) / L;
  const bar = (h, t, w) => {
    const c = (u, dy, dd) => F.P(u, y(u) + h + dy, dd);
    for (const s of [-1, 1]) {
      const a = [c(0, -t, s * w), c(L, -t, s * w), c(L, t, s * w), c(0, t, s * w)];
      quad4(out, 'dark', ...(s > 0 ? a : flip(a)), ink);
    }
    quad4(out, 'dark', c(0, t, w), c(L, t, w), c(L, t, -w), c(0, t, -w), ink);
    if (detail > 1) quad4(out, 'dark', c(0, -t, -w), c(L, -t, -w), c(L, -t, w), c(0, -t, w), ink);
  };
  if (detail < 2) bar(0.62, 0.3, 0.05);
  else for (const h of [0.3, 0.58, 0.88]) bar(h, 0.06, 0.05);
  if (!detail) return;
  const n = Math.max(1, Math.round(L / (detail > 1 ? pitch : pitch * 2)));
  for (let i = 0; i <= n; i++) {
    const u = (L * i) / n;
    fbox(out, 'dark', F, u - 0.13, u + 0.13, y(u) - 0.05, y(u) + 1.18, -0.13, 0.13, ink);
  }
}

/** Two flights with a landing, solid cheeks pierced by a passage arch, rails on both sides. */
function stairs(out, F, d0, d1, half, detail) {
  const run = d1 - d0,
    land = 1.3,
    first = d0 + (run - land) / 2,
    middle = DECK / 2 + 0.1;
  const flights = [
      [d0, DECK, first, middle],
      [first + land, middle, d1, 0],
    ],
    line = [
      [d0 - 0.1, DECK + 0.12],
      [d0 + 0.25, DECK + 0.12],
      [first + 0.25, middle + 0.12],
      [first + land + 0.25, middle + 0.12],
      [d1 + 0.45, 0.12],
    ];
  if (!detail) {
    quad4(
      out,
      'step',
      F.P(-half, FOOT, d1 + 2.4),
      F.P(half, FOOT, d1 + 2.4),
      F.P(half, DECK, d0),
      F.P(-half, DECK, d0),
      tread,
    );
    for (const s of [-1, 1]) {
      const p = [F.P(s * half, FOOT, d0), F.P(s * half, FOOT, d1 + 2.4), F.P(s * half, DECK, d0)];
      tri(out, 'white', ...(s > 0 ? [p[1], p[0], p[2]] : [p[0], p[1], p[2]]), white);
    }
    return;
  }
  const n = [0, 4, 15][detail];
  for (const [a, y0, b, y1] of flights)
    for (let i = 0; i < n; i++) {
      const top = y0 - ((y0 - y1) * i) / n,
        low = y0 - ((y0 - y1) * (i + 1)) / n,
        e = a + ((b - a) * i) / n,
        g = a + ((b - a) * (i + 1)) / n;
      // Tread below the nosing, then the riser in front of it.
      quad4(
        out,
        'step',
        F.P(-half, low, g),
        F.P(half, low, g),
        F.P(half, low, e),
        F.P(-half, low, e),
        tread,
      );
      quad4(
        out,
        'step',
        F.P(-half, low, e),
        F.P(half, low, e),
        F.P(half, top, e),
        F.P(-half, top, e),
        tread,
      );
    }
  quad4(
    out,
    'step',
    F.P(-half, middle, first + land),
    F.P(half, middle, first + land),
    F.P(half, middle, first),
    F.P(-half, middle, first),
    tread,
  );
  // Lower end of the flight, down into the ground.
  quad4(
    out,
    'step',
    F.P(-half, FOOT, d1),
    F.P(half, FOOT, d1),
    F.P(half, 0, d1),
    F.P(-half, 0, d1),
    tread,
  );
  if (detail > 1)
    for (const u of [-half * 0.45, half * 0.45])
      for (const [a, y0, b, y1] of flights)
        quad4(
          out,
          'step',
          F.P(u - 0.13, y1 + 0.09, b),
          F.P(u + 0.13, y1 + 0.09, b),
          F.P(u + 0.13, y0 + 0.09, a),
          F.P(u - 0.13, y0 + 0.09, a),
          strip,
        );
  for (const s of [-1, 1]) {
    const u0 = s > 0 ? half : -half - 0.4,
      u1 = s > 0 ? half + 0.4 : -half;
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, ya] = line[i],
        [b, yb] = line[i + 1];
      quad4(
        out,
        'white',
        F.P(u1, FOOT, b),
        F.P(u1, FOOT, a),
        F.P(u1, ya, a),
        F.P(u1, yb, b),
        white,
      );
      quad4(
        out,
        'white',
        F.P(u0, FOOT, a),
        F.P(u0, FOOT, b),
        F.P(u0, yb, b),
        F.P(u0, ya, a),
        white,
      );
      quad4(out, 'white', F.P(u0, yb, b), F.P(u1, yb, b), F.P(u1, ya, a), F.P(u0, ya, a), cream);
    }
    const [e, ye] = line.at(-1);
    quad4(out, 'white', F.P(u0, FOOT, e), F.P(u1, FOOT, e), F.P(u1, ye, e), F.P(u0, ye, e), white);
    const um = (u0 + u1) / 2,
      at = (i) => {
        const p = F.P(um, line[i][1], line[i][0]);
        return p;
      };
    rail(out, at(1), at(2), detail, 1.9);
    rail(out, at(2), at(3), detail, 3);
    rail(out, at(3), at(4), detail, 1.9);
    // Passage under the stair beside the hall wall.
    const G = facade(
      F.P(s * (half + 0.4), 0, d0 + 1.35).filter((_, i) => i !== 1),
      s > 0 ? F.normal.map((v) => -v) : F.normal,
    );
    arch(out, G, 0, 0, false, detail, true);
  }
}

function stele(out, detail) {
  // Inscribed stone pillar left of the entrance path.
  const x = -14.3,
    z = 30.3,
    ring = (h, y) => [
      [x - h, y, z + h],
      [x + h, y, z + h],
      [x + h, y, z - h],
      [x - h, y, z - h],
    ];
  const a = ring(2.95, FOOT),
    b = ring(2.35, 2.05);
  for (let i = 0; i < 4; i++)
    quad4(out, 'stele', a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], granite);
  abox(out, 'dark', [x - 2.5, 2.0, z - 2.5], [x + 2.5, 2.5, z + 2.5], ink);
  abox(out, 'stele', [x - 0.92, 2.45, z - 0.92], [x + 0.92, 10.6, z + 0.92], granite, {
    bottom: false,
  });
  if (detail < 2) return;
  // Six carved characters, as groups of strokes.
  const F = facade([x, z + 0.92], [1, 0]);
  for (let i = 0; i < 6; i++) {
    const y = 9.7 - i * 1.2;
    fbox(out, 'dark', F, -0.38, 0.38, y - 0.06, y + 0.05, 0, 0.035, ink);
    fbox(out, 'dark', F, -0.3, 0.3, y - 0.42, y - 0.33, 0, 0.035, ink);
    fbox(out, 'dark', F, -0.06, 0.05, y - 0.62, y + 0.24, 0, 0.04, ink);
    fbox(out, 'dark', F, i % 2 ? 0.2 : -0.3, i % 2 ? 0.3 : -0.2, y - 0.6, y - 0.02, 0, 0.035, ink);
  }
}

function build(out, detail) {
  halls(out, detail);
  roof(out, detail);
  const front = facade([0, 0], [1, 0]),
    right = facade([0, 0], [0, -1]),
    left = facade([0, 0], [0, 1]);
  stairs(out, front, Z, 33.2, 2.85, detail);
  stairs(out, right, X, 25.6, 4.3, detail);
  stairs(out, left, X, 25.6, 4.3, detail);
  stele(out, detail);
  // Balcony rails, open at the three stairs.
  const h = DECK - 0.02,
    e = 0.16,
    runs = [
      [
        [-X + e, Z - e],
        [-3.05, Z - e],
      ],
      [
        [3.05, Z - e],
        [X - e, Z - e],
      ],
      [
        [X - e, Z - e],
        [X - e, 4.5],
      ],
      [
        [X - e, -4.5],
        [X - e, -Z + e],
      ],
      [
        [X - e, -Z + e],
        [-X + e, -Z + e],
      ],
      [
        [-X + e, -Z + e],
        [-X + e, -4.5],
      ],
      [
        [-X + e, 4.5],
        [-X + e, Z - e],
      ],
    ];
  for (const [p, q] of runs) rail(out, [p[0], h, p[1]], [q[0], h, q[1]], detail);
}
const over = { over: ['white', 'concrete', 'roof', 'dark', 'step', 'stele', 'glass'] };
export const buildSkyline = layered((out) => build(out, 0), over);
export const buildDistrict = layered((out) => build(out, 1), over);
export const buildMaster = layered((out) => build(out, 2), over);
