/** Clock tower of Faisalabad: four porticoes, a tapering sandstone shaft and a small pale dome. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', metallic: 0, roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.84 },
  roof: { slot: 'roof', graph: 'plaster_lime', metallic: 0, roughness: 0.82 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.92 },
  door: { slot: 'door', graph: 'wood_plain', metallic: 0, roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.1, roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#4a4440', name: 'Shaded opening', roughness: 0.85 },
};

const C = {
  stone: rgb('b97f6b'),
  light: rgb('c6917c'),
  deep: rgb('a16a57'),
  buff: rgb('cda382'),
  cream: rgb('e6d8b8'),
  dome: rgb('e2dac0'),
  sign: rgb('86ada0'),
  signText: rgb('d9e4d6'),
  door: rgb('cfcbb8'),
  lattice: rgb('8f8d7e'),
  dark: rgb('4a423d'),
  dial: rgb('eeeadb'),
  paving: rgb('a9978a'),
  curb: rgb('c2b8a8'),
  iron: rgb('5d5a56'),
  farShaft: rgb('ba8873'),
  farBase: rgb('b98d73'),
};

// Heights above the island, half widths of the shaft (camera solution on two photographs).
const FOOT = -1;
const TERRACE = 0.4;
const PORCH = { u: 1.95, d: 3.39, pedestal: 1.78, neck: 5.75, beam: 6.52, eave: 7.82, apex: 9.12 };
const CORE = { d: 2.72, u: 2.25 };
const BAY = 1.42;
const STAGES = [
  { y0: 7.4, y1: 9.55, half: 2.52, top: 9.79 },
  { y0: 9.79, y1: 13.05, half: 2.48, top: 13.56, ledges: [10.85, 11.92, 12.94] },
  { y0: 13.56, y1: 18.1, half: 2.42, top: 18.4, ledges: [14.46, 15.43, 16.32, 17.23] },
  { y0: 18.4, y1: 21.4, half: 2.35, top: 21.78, ledges: [19.15, 20.09, 20.9] },
];
const BELFRY = { y0: 21.78, y1: 24.3, half: 2.24, top: 25.3 };
const ROOF = 25.3;

/** Frames through the axis of the tower: u along a side, d out from the middle. */
const SIDES = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
].map((along) => facade([0, 0], along));
/** An outline made of the same line of [u, d] points on all four sides. */
const around = (line) =>
  SIDES.flatMap((F) => line.map(([u, d]) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]]));
const square = (half) => around([[-half, half]]);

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

/** Raised strokes, for the monograms and the hands of the clock. */
function stroke(out, slot, F, d, [u0, y0], [u1, y1], w, color) {
  const l = Math.hypot(u1 - u0, y1 - y0);
  const [a, b] = [(-(y1 - y0) / l) * (w / 2), ((u1 - u0) / l) * (w / 2)];
  const outline = [
    [u0 + a, y0 + b],
    [u0 - a, y0 - b],
    [u1 - a, y1 - b],
    [u1 + a, y1 + b],
  ];
  sheet(out, slot, F, d, outline, color);
}
const disc = (u, y, r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((i + turn) / n) * Math.PI * 2;
    return [u + r * Math.cos(t), y + r * Math.sin(t)];
  });
/** Flat underside of a projecting part. */
function under(out, slot, F, u0, u1, d0, d1, y, color) {
  quad4(out, slot, F.P(u0, y, d0), F.P(u1, y, d0), F.P(u1, y, d1), F.P(u0, y, d1), color);
}

/** Urn on a small foot. */
function urn(out, x, z, y, h, detail) {
  const n = detail === 3 ? 10 : detail === 2 ? 7 : 5;
  const r = h * 0.19;
  const rows =
    detail < 2
      ? [
          [0, 0.8],
          [0.45, 1],
          [1, 0.08],
        ]
      : [
          [0, 1],
          [0.12, 0.95],
          [0.18, 0.45],
          [0.3, 0.75],
          [0.48, 1.05],
          [0.62, 0.7],
          [0.7, 0.32],
          [0.78, 0.5],
          [0.86, 0.3],
          [1, 0.05],
        ];
  const profile = rows.map(([t, k]) => [y + h * t, r * k, r * k]);
  lathe(out, 'trim', [x, z], profile, n, C.cream, { rotation: Math.PI / n, capTop: true });
}

/** White ladder of small panels beside the windows. */
function ladder(out, F, u, d, y0, y1, cells, detail) {
  const w = 0.5;
  if (detail === 1) {
    sheet(out, 'trim', F, d + 0.04, box4(u - 0.1, u + 0.1, y0, y1), C.cream);
    return;
  }
  const line = 0.07;
  const holes = [];
  const total = cells.reduce((s, v) => s + v, 0);
  let y = y0 + line;
  const span = y1 - y0 - line * (cells.length + 1);
  for (const c of cells) {
    const h = (span * c) / total;
    holes.push(box4(u - w / 2 + line, u + w / 2 - line, y, y + h));
    const m = y + h / 2;
    if (detail === 3) {
      const k = c > 1 ? h * 0.36 : 0.1;
      const dot =
        c > 1
          ? [
              [u - 0.1, m - k + 0.08],
              [u, m - k],
              [u + 0.1, m - k + 0.08],
              [u + 0.07, m],
              [u + 0.1, m + k - 0.08],
              [u, m + k],
              [u - 0.1, m + k - 0.08],
              [u - 0.07, m],
            ]
          : disc(u, m, k, 6);
      sheet(out, 'trim', F, d + 0.03, dot, C.cream);
    } else
      sheet(out, 'trim', F, d + 0.03, box4(u - 0.07, u + 0.07, m - h * 0.3, m + h * 0.3), C.cream);
    y += h + line;
  }
  slab(out, 'trim', F, d, d + 0.06, box4(u - w / 2, u + w / 2, y0, y1), C.cream, holes);
}

/** White leaf ornament that stands on a cornice at both ends of a side. */
function corner(out, F, sign, d, y, half, h, detail, pierced) {
  const inner = BAY;
  const c = sign * (half + inner) * 0.5;
  const k = (half - inner) / 2;
  const outline =
    detail === 1
      ? [
          [c - k, y],
          [c + k, y],
          [c + k * 0.4, y + h * 0.4],
          [c, y + h],
          [c - k * 0.4, y + h * 0.4],
        ]
      : [
          [c - k, y],
          [c + k, y],
          [c + k * 0.92, y + h * 0.18],
          [c + k * 0.4, y + h * 0.42],
          [c + k * 0.24, y + h * 0.8],
          [c, y + h],
          [c - k * 0.24, y + h * 0.8],
          [c - k * 0.4, y + h * 0.42],
          [c - k * 0.92, y + h * 0.18],
        ];
  const holes =
    detail === 3 && pierced
      ? [
          disc(c, y + h * 0.55, 0.08, 6),
          disc(c - 0.17, y + h * 0.22, 0.08, 6),
          disc(c + 0.17, y + h * 0.22, 0.08, 6),
        ]
      : [];
  slab(out, 'trim', F, d - 0.14, d, outline, C.cream, holes, { back: true });
}

/** One stage of the shaft: corner piers with horizontal joints, a set-back middle and a cornice. */
function stage(out, { y0, y1, half, top, ledges = [] }, detail) {
  if (detail < 1) {
    const ring = square(half + 0.03);
    walls(out, 'stone', ring, y0, y1, C.farShaft);
    sweep(
      out,
      'stone',
      ring,
      [
        [0, y1],
        [0.16, top],
        [-0.1, top],
      ],
      C.deep,
    );
    return;
  }
  const set = 0.13;
  const ring = around([
    [-half, half],
    [-BAY, half],
    [-BAY, half - set],
    [BAY, half - set],
    [BAY, half],
  ]);
  walls(out, 'stone', ring, y0, y1, C.stone);
  sweep(
    out,
    'stone',
    square(half),
    detail === 1
      ? [
          [-0.15, y1],
          [0.06, y1],
          [0.17, top - 0.08],
          [0.17, top],
          [-0.2, top],
        ]
      : [
          [-0.15, y1],
          [0.05, y1],
          [0.07, y1 + (top - y1) * 0.4],
          [0.13, y1 + (top - y1) * 0.5],
          [0.18, top - 0.09],
          [0.18, top - 0.02],
          [-0.2, top],
        ],
    C.light,
  );
  // Horizontal joints stand out as thin ledges on the piers only
  for (const y of ledges)
    for (const F of SIDES)
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-half - 0.05, -BAY] : [BAY, half + 0.05];
        if (detail === 1)
          sheet(out, 'stone', F, half + 0.03, box4(a, b, y - 0.05, y + 0.05), C.deep);
        else
          fbox(out, 'stone', F, a, b, y - 0.05, y + 0.04, half - 0.02, half + 0.06, C.deep, {
            bottom: true,
          });
      }
  if (detail === 3 && top - y1 > 0.4)
    for (const F of SIDES)
      for (let i = 0; i < 24; i++) {
        const u = -half + 0.1 + (i * (2 * half - 0.2)) / 23;
        fbox(out, 'stone', F, u - 0.05, u + 0.05, y1 + 0.1, y1 + 0.22, half, half + 0.13, C.deep, {
          bottom: true,
        });
      }
}

function clock(out, F, detail) {
  const d = STAGES[3].half - 0.13;
  const y = 19.87;
  if (detail === 0) {
    sheet(out, 'trim', F, STAGES[3].half + 0.08, disc(0, y, 0.9, 8, 0.5), C.dial);
    return;
  }
  const n = detail === 3 ? 32 : detail === 2 ? 20 : 12;
  // The dial lies in a broad molded ring of stone
  slab(out, 'stone', F, d, d + 0.2, disc(0, y, 1.26, n), C.light, [disc(0, y, 0.86, n)]);
  if (detail === 3)
    slab(out, 'stone', F, d + 0.2, d + 0.25, disc(0, y, 1.17, n), C.stone, [disc(0, y, 0.98, n)]);
  sheet(out, 'trim', F, d + 0.05, disc(0, y, 0.86, n), C.dial);
  if (detail > 1) {
    slab(out, 'metal', F, d + 0.05, d + 0.08, disc(0, y, 0.86, n), C.iron, [disc(0, y, 0.8, n)]);
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * Math.PI * 2;
      const at = (r) => [r * Math.sin(t), y + r * Math.cos(t)];
      stroke(out, 'metal', F, d + 0.08, at(0.56), at(0.78), detail === 3 ? 0.09 : 0.11, C.iron);
    }
    if (detail === 3)
      for (let i = 0; i < 6; i++) {
        const at = (r, k) => [r * Math.sin((k * Math.PI) / 6), y + r * Math.cos((k * Math.PI) / 6)];
        stroke(out, 'metal', F, d + 0.09, at(0.5, 2 * i), at(0.22, 2 * i + 1), 0.025, C.iron);
        stroke(out, 'metal', F, d + 0.09, at(0.22, 2 * i + 1), at(0.5, 2 * i + 2), 0.025, C.iron);
      }
    stroke(out, 'metal', F, d + 0.12, [0.03, y - 0.05], [-0.4, y + 0.22], 0.08, C.dark);
    stroke(out, 'metal', F, d + 0.12, [-0.03, y - 0.08], [0.2, y + 0.66], 0.05, C.dark);
  } else {
    stroke(out, 'metal', F, d + 0.09, [0, y], [-0.4, y + 0.22], 0.12, C.dark);
    stroke(out, 'metal', F, d + 0.09, [0, y], [0.2, y + 0.66], 0.1, C.dark);
  }
  // White fillings in the corners of the panel
  for (const s of [-1, 1])
    for (const [y1, up] of [
      [18.5, 1],
      [21.28, -1],
    ]) {
      const e = s * 1.38;
      const shape = [
        [e, y1],
        [e - s * 0.62, y1],
        [e - s * 0.3, y1 + up * 0.22],
        [e - s * 0.14, y1 + up * 0.62],
        [e, y1 + up * 0.7],
      ];
      const holes = detail === 3 ? [disc(e - s * 0.12, y1 + up * 0.13, 0.06, 6)] : [];
      slab(out, 'trim', F, d, d + 0.05, shape, C.cream, holes);
    }
}

/** Window with a white frame on the stage above the porticoes. */
function lowerWindow(out, F, detail) {
  const d = STAGES[1].half - 0.13;
  if (detail === 1) {
    sheet(out, 'trim', F, d + 0.04, gap(0, 10.6, 1.16, 2.35, 'round', 4), C.cream);
    sheet(out, 'dark', F, d + 0.08, gap(0, 10.75, 0.86, 2.05, 'round', 4), C.dark);
  } else {
    const n = detail === 3 ? 10 : 6;
    const hole = gap(0, 10.72, 0.9, 2.08, 'round', n);
    slab(out, 'trim', F, d, d + 0.12, gap(0, 10.6, 1.16, 2.35, 'round', n), C.cream, [hole]);
    sheet(out, 'dark', F, d + 0.02, hole, C.dark);
    fbox(out, 'trim', F, -0.05, 0.05, 10.72, 12.76, d + 0.02, d + 0.1, C.cream);
    for (const y of [11.32, 12.0])
      fbox(out, 'trim', F, -0.45, 0.45, y - 0.045, y + 0.045, d + 0.02, d + 0.09, C.cream);
    fbox(out, 'stone', F, -0.78, 0.78, 10.44, 10.6, d, d + 0.24, C.light, { bottom: true });
    if (detail === 3) {
      const drops = [];
      for (let i = 0; i <= 8; i++)
        drops.push([-0.62 + i * 0.155, 10.22 - 0.2 * Math.abs(Math.sin(i * 0.9))]);
      slab(out, 'stone', F, d, d + 0.09, [...drops, [0.62, 10.44], [-0.62, 10.44]], C.deep);
    }
  }
  for (const s of [-1, 1]) {
    ladder(out, F, s * 1.1, d, 9.93, 12.6, [1, 2.1, 1, 2.1], detail);
    if (detail > 1)
      fbox(
        out,
        'trim',
        F,
        Math.min(s * 0.85, s * 0.66),
        Math.max(s * 0.85, s * 0.66),
        9.93,
        10.03,
        d,
        d + 0.06,
        C.cream,
      );
  }
}

/** Balcony with a pierced parapet on two consoles, and the double window behind it. */
function balcony(out, F, detail) {
  const back = STAGES[2].half - 0.13;
  const [lo, hi, reach] = [13.33, 14.28, 3.2];
  fbox(out, 'stone', F, -1.1, 1.1, lo - 0.1, lo + 0.1, back, reach + 0.05, C.light, {
    bottom: true,
  });
  if (detail === 1) {
    fbox(out, 'stone', F, -1.05, 1.05, lo + 0.1, hi, back, reach, C.stone);
    for (const s of [-1, 1])
      fbox(out, 'stone', F, s * 0.85 - 0.14, s * 0.85 + 0.14, 12.7, lo - 0.1, back, 2.9, C.deep, {
        bottom: true,
      });
    sheet(out, 'trim', F, back + 0.05, box4(-0.68, 0.68, hi, 15.95), C.cream);
    for (const s of [-1, 1])
      sheet(out, 'dark', F, back + 0.09, box4(s * 0.31 - 0.23, s * 0.31 + 0.23, hi, 15.75), C.dark);
  } else {
    fbox(out, 'stone', F, -0.95, 0.95, lo + 0.1, hi - 0.1, reach - 0.12, reach - 0.02, C.stone);
    fbox(out, 'stone', F, -1.1, 1.1, hi - 0.1, hi, reach - 0.18, reach + 0.05, C.light, {
      bottom: true,
    });
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-1.07, -0.87] : [0.87, 1.07];
      fbox(out, 'stone', F, a, b, lo + 0.1, hi + 0.06, reach - 0.2, reach + 0.03, C.light);
      const [e, f] = s < 0 ? [-1.05, -0.95] : [0.95, 1.05];
      fbox(out, 'stone', F, e, f, lo + 0.1, hi - 0.02, back, reach - 0.2, C.stone);
      // Consoles in two steps
      fbox(out, 'stone', F, s * 0.86 - 0.13, s * 0.86 + 0.13, 12.85, lo - 0.1, back, 3.0, C.deep, {
        bottom: true,
      });
      fbox(out, 'stone', F, s * 0.86 - 0.11, s * 0.86 + 0.11, 12.4, 12.85, back, 2.68, C.deep, {
        bottom: true,
      });
    }
    const m = detail === 3 ? 6 : 4;
    for (let i = 0; i < m; i++) {
      const u = -0.78 + ((i + 0.5) * 1.56) / m;
      const r = detail === 3 ? 0.11 : 0.15;
      sheet(
        out,
        'dark',
        F,
        reach + 0.01,
        disc(u, (lo + hi) / 2 + 0.02, r, detail === 3 ? 8 : 4, 0.5),
        C.deep,
      );
      if (detail === 3)
        for (const v of [0.27, -0.23])
          sheet(
            out,
            'dark',
            F,
            reach + 0.01,
            disc(u + 0.13, (lo + hi) / 2 + 0.02 + v, 0.06, 4),
            C.deep,
          );
    }
    const n = detail === 3 ? 6 : 3;
    const lights = [-1, 1].map((s) => gap(s * 0.3, 13.5, 0.46, 2.25, 'round', n));
    slab(out, 'trim', F, back, back + 0.1, box4(-0.68, 0.68, 13.44, 15.93), C.cream, lights);
    for (const g of lights) sheet(out, 'dark', F, back + 0.02, g, C.dark);
    fbox(out, 'stone', F, -0.82, 0.82, 15.93, 16.06, back, back + 0.16, C.light, { bottom: true });
    if (detail === 3) {
      for (let i = 0; i < 6; i++) {
        const t = (i / 6) * Math.PI * 2;
        sheet(
          out,
          'stone',
          F,
          back + 0.04,
          disc(0.13 * Math.cos(t), 16.56 + 0.13 * Math.sin(t), 0.075, 6),
          C.deep,
        );
      }
      sheet(out, 'stone', F, back + 0.05, disc(0, 16.56, 0.06, 6), C.light);
    }
  }
  for (const s of [-1, 1])
    ladder(out, F, s * 1.1, back, 13.62, 17.55, [1, 2.1, 1, 2.1, 1, 2.1], detail);
  // White scrolls with a palmette above the window
  const w = 0.88;
  slab(
    out,
    'trim',
    F,
    back,
    back + 0.07,
    detail === 1
      ? [
          [-w, 17.35],
          [w, 17.35],
          [0, 18.05],
        ]
      : [
          [-w, 17.32],
          [-0.62, 17.32],
          [-0.35, 17.46],
          [0, 17.52],
          [0.35, 17.46],
          [0.62, 17.32],
          [w, 17.32],
          [w, 17.44],
          [0.55, 17.52],
          [0.3, 17.72],
          [0.2, 17.95],
          [0, 18.06],
          [-0.2, 17.95],
          [-0.3, 17.72],
          [-0.55, 17.52],
          [-w, 17.44],
        ],
    C.cream,
  );
}

/** Royal monogram on the piers above the porticoes. */
function monogram(out, F, u, detail) {
  const d = STAGES[0].half + 0.03;
  if (detail === 1) return;
  const y = 8.94;
  const w = 0.07;
  const s = (a, b) =>
    stroke(out, 'trim', F, d, [u + a[0], y + a[1]], [u + b[0], y + b[1]], w, C.cream);
  s([-0.2, 0.52], [-0.02, 0]);
  s([-0.02, 0], [0.17, 0.52]);
  if (detail === 3) {
    s([-0.16, 0], [-0.16, 0.36]);
    s([0.07, 0], [0.07, 0.36]);
    s([0.07, 0.36], [0.2, 0.28]);
    s([0.2, 0.28], [0.08, 0.17]);
    s([0.1, 0.17], [0.22, 0]);
    s([-0.16, 0.18], [0.08, 0.18]);
  }
}

/** Open stage above the clocks with three arches a side, bracketed cornice and the crown. */
function belfry(out, detail) {
  const { y0, y1, half, top } = BELFRY;
  if (detail === 0) {
    walls(out, 'stone', square(half), y0, y1, C.farShaft);
    for (const F of SIDES)
      for (const u of [-1.03, 1.03])
        sheet(out, 'dark', F, half + 0.05, box4(u - 0.29, u + 0.29, 22.5, 23.6), C.dark);
  } else {
    const n = detail === 3 ? 8 : 4;
    walls(
      out,
      'stone',
      around([
        [-half, half],
        [-BAY, half],
        [-BAY, half - 0.3],
        [BAY, half - 0.3],
        [BAY, half],
      ]),
      y0,
      y1,
      C.deep,
    );
    for (const F of SIDES) {
      const arches = [-0.95, 0, 0.95].map((u) => gap(u, 22.45, 0.6, 1.17, 'round', n));
      slab(
        out,
        'stone',
        F,
        half - 0.3,
        half - 0.1,
        box4(-BAY + 0.001, BAY - 0.001, y0, y1),
        C.stone,
        arches,
      );
      sheet(out, 'dark', F, half - 0.27, arches[0], C.dark);
      sheet(out, 'dark', F, half - 0.27, arches[2], C.dark);
      if (detail === 3)
        for (const u of [-0.95, 0, 0.95])
          slab(
            out,
            'stone',
            F,
            half - 0.1,
            half - 0.05,
            [
              ...roundArch(0.42, 8).map(([a, b]) => [u + a, 23.32 + b]),
              ...roundArch(0.33, 8)
                .reverse()
                .map(([a, b]) => [u + a, 23.32 + b]),
            ],
            C.light,
          );
      // Painted sign board under the arches
      fbox(out, 'metal', F, -1.44, 1.44, 21.82, 22.42, half - 0.12, half + 0.12, C.sign, {
        bottom: true,
      });
      if (detail === 3)
        for (let i = 0; i < 9; i++) {
          const u = -1.2 + i * 0.3;
          stroke(
            out,
            'metal',
            F,
            half + 0.15,
            [u - 0.1, 22.05],
            [u + 0.1, 22.02 + (i % 3) * 0.05],
            0.045,
            C.signText,
          );
          stroke(
            out,
            'metal',
            F,
            half + 0.15,
            [u + 0.02, 22.0],
            [u + 0.05, 22.28 - (i % 2) * 0.08],
            0.035,
            C.signText,
          );
        }
    }
  }
  sweep(
    out,
    'stone',
    square(half),
    detail === 0
      ? [
          [0, y1],
          [0.29, top],
          [-0.6, top],
        ]
      : [
          [-0.35, y1],
          [0.05, y1],
          [0.05, y1 + 0.35],
          [0.12, y1 + 0.42],
          [0.29, top - 0.16],
          [0.29, top],
          [-0.8, top],
        ],
    C.light,
  );
  if (detail > 1)
    for (const F of SIDES) {
      const n = detail === 3 ? 26 : 12;
      for (let i = 0; i < n; i++) {
        const u = -half + 0.05 + (i * (2 * half - 0.1)) / (n - 1);
        const w = detail === 3 ? 0.055 : 0.1;
        fbox(
          out,
          'stone',
          F,
          u - w,
          u + w,
          y1 + 0.42,
          top - 0.3,
          half + 0.05,
          half + 0.17,
          C.deep,
          { bottom: true },
        );
      }
    }
  crown(out, detail);
}

function crown(out, detail) {
  const n = detail === 3 ? 28 : detail === 2 ? 18 : detail === 1 ? 14 : 10;
  // Dome on a drum
  const rows = detail === 3 ? 9 : detail === 2 ? 6 : detail === 1 ? 5 : 3;
  const profile = [[ROOF - 0.1, 1.8, 1.8]];
  for (let i = 0; i <= rows; i++) {
    const t = (i / rows) * (Math.PI / 2) * 0.93;
    profile.push([27.1 + 2.4 * Math.sin(t), 1.8 * Math.cos(t), 1.8 * Math.cos(t)]);
  }
  lathe(out, 'roof', [0, 0], profile, n, C.dome, { rotation: Math.PI / n, capTop: true });
  const m = detail === 3 ? 12 : 6;
  lathe(
    out,
    'trim',
    [0, 0],
    detail < 2
      ? [
          [29.35, 0.42, 0.42],
          [30.6, 0.3, 0.3],
          [33.3, 0.04, 0.04],
        ]
      : [
          [29.35, 0.42, 0.42],
          [29.8, 0.36, 0.36],
          [30.0, 0.18, 0.18],
          [30.35, 0.3, 0.3],
          [30.6, 0.16, 0.16],
          [30.85, 0.25, 0.25],
          [31.1, 0.1, 0.1],
          [32.1, 0.045, 0.045],
        ],
    m,
    C.dome,
    { capTop: true },
  );
  if (detail > 0) {
    const ball = detail === 3 ? 10 : 6;
    lathe(
      out,
      'metal',
      [0, 0],
      [-90, -45, 0, 45, 90].map((a) => {
        const r = Math.max(0.01, 0.15 * Math.cos((a * Math.PI) / 180));
        return [32.24 + 0.15 * Math.sin((a * Math.PI) / 180), r, r];
      }),
      ball,
      C.iron,
      { capTop: false },
    );
  }
  // Open metal crescent on the ball
  const F = SIDES[0];
  const k = detail === 3 ? 16 : 8;
  const [ro, ri] = [0.52, detail < 2 ? 0.42 : 0.47];
  const ring = [];
  for (let i = 0; i <= k; i++) {
    const t = Math.PI * (0.5 + 0.12) + (i / k) * Math.PI * 1.76;
    ring.push([ro * Math.cos(t), 32.88 + ro * Math.sin(t)]);
  }
  for (let i = k; i >= 0; i--) {
    const t = Math.PI * (0.5 + 0.12) + (i / k) * Math.PI * 1.76;
    ring.push([ri * Math.cos(t), 32.92 + ri * Math.sin(t)]);
  }
  if (detail > 0) slab(out, 'metal', F, -0.03, 0.03, ring, C.iron, [], { back: true });
  // Corner turrets with urns, arched gables with a round light
  for (const F of SIDES) {
    const u = 1.88;
    const p = F.P(u, 0, u);
    fbox(out, 'stone', F, u - 0.33, u + 0.33, ROOF, 26.3, u - 0.33, u + 0.33, C.stone);
    if (detail > 0)
      fbox(out, 'stone', F, u - 0.4, u + 0.4, 26.3, 26.48, u - 0.4, u + 0.4, C.light, {
        bottom: true,
      });
    urn(out, p[0], p[2], detail > 0 ? 26.48 : 26.3, 1.5, detail);
    const a = detail === 3 ? 14 : detail === 2 ? 8 : detail === 1 ? 6 : 4;
    const gable = gap(0, ROOF, 2.16, 2.7, 'round', a);
    const hole = detail > 1 ? [disc(0, 26.62, 0.42, detail === 3 ? 16 : 10)] : [];
    slab(out, 'stone', F, 0.9, 2.02, gable, C.stone, hole);
    if (detail > 1) {
      sheet(out, 'dark', F, 1.9, hole[0], C.deep);
      slab(out, 'stone', F, 2.02, 2.1, disc(0, 26.62, 0.62, detail === 3 ? 16 : 10), C.light, [
        disc(0, 26.62, 0.42, detail === 3 ? 16 : 10),
      ]);
      slab(
        out,
        'stone',
        F,
        1.8,
        2.12,
        [
          ...roundArch(1.16, a).map(([x, y]) => [x, 26.92 + y]),
          ...roundArch(0.98, a)
            .reverse()
            .map(([x, y]) => [x, 26.92 + y]),
        ],
        C.light,
        [],
        { back: true },
      );
    } else if (detail === 1) sheet(out, 'dark', F, 2.06, disc(0, 26.62, 0.5, 8), C.deep);
    urn(out, F.P(0, 0, 1.75)[0], F.P(0, 0, 1.75)[2], 28.0, 1.05, detail);
    // Low parapet between turret and gable
    if (detail > 0)
      for (const s of [-1, 1])
        fbox(
          out,
          'stone',
          F,
          Math.min(s * 1.07, s * 1.56),
          Math.max(s * 1.07, s * 1.56),
          ROOF,
          25.72,
          1.75,
          2.0,
          C.stone,
        );
  }
  if (detail === 0)
    for (const F of SIDES) sheet(out, 'dark', F, 2.06, disc(0, 26.62, 0.5, 6), C.deep);
}

function column(out, F, u, detail) {
  const { d, pedestal, neck, beam } = PORCH;
  const p = F.P(u, 0, d);
  const at = [p[0], p[2]];
  const n = detail === 3 ? 18 : detail === 2 ? 10 : 6;
  fbox(out, 'stone', F, u - 0.42, u + 0.42, TERRACE, pedestal - 0.16, d - 0.42, d + 0.42, C.stone);
  fbox(
    out,
    'stone',
    F,
    u - 0.47,
    u + 0.47,
    pedestal - 0.16,
    pedestal,
    d - 0.47,
    d + 0.47,
    C.light,
    { bottom: true },
  );
  lathe(
    out,
    'stone',
    at,
    detail > 1
      ? [
          [pedestal, 0.4, 0.4],
          [pedestal + 0.12, 0.41, 0.41],
          [pedestal + 0.2, 0.34, 0.34],
          [pedestal + 0.3, 0.36, 0.36],
          [pedestal + 0.36, 0.3, 0.3],
          [neck, 0.26, 0.26],
        ]
      : [
          [pedestal, 0.33, 0.33],
          [neck, 0.27, 0.27],
        ],
    n,
    C.buff,
    { capTop: false },
  );
  lathe(
    out,
    'stone',
    at,
    detail > 1
      ? [
          [neck, 0.31, 0.31],
          [neck + 0.08, 0.31, 0.31],
          [neck + 0.1, 0.28, 0.28],
          [neck + 0.35, 0.36, 0.36],
          [neck + 0.37, 0.31, 0.31],
          [beam - 0.12, 0.46, 0.46],
        ]
      : [
          [neck, 0.27, 0.27],
          [beam - 0.12, 0.45, 0.45],
        ],
    detail === 3 ? 12 : n,
    C.light,
    { capTop: false },
  );
  fbox(out, 'stone', F, u - 0.44, u + 0.44, beam - 0.12, beam, d - 0.44, d + 0.44, C.light, {
    bottom: true,
  });
  // Leaves of the capital
  if (detail === 3)
    for (let i = 0; i < 8; i++) {
      const t = ((i + 0.5) / 8) * Math.PI * 2;
      const G = facade([at[0], at[1]], [Math.cos(t), Math.sin(t)]);
      fbox(out, 'stone', G, -0.06, 0.06, neck + 0.12, neck + 0.34, 0.26, 0.4, C.deep, {
        bottom: true,
      });
      fbox(out, 'stone', G, -0.05, 0.05, neck + 0.4, beam - 0.14, 0.32, 0.47, C.deep, {
        bottom: true,
      });
    }
}

/** Door wall inside a portico: arch, carved panel, white door, rusticated edges. */
function doorway(out, F, detail) {
  const d = CORE.d;
  const [spring, r] = [3.72, 1.08];
  if (detail === 1) {
    sheet(out, 'stone', F, d + 0.05, gap(0, TERRACE, 2.9, 4.85, 'round', 6), C.light);
    sheet(out, 'stone', F, d + 0.1, gap(0, 3.6, 2.1, 1.2, 'round', 6), C.buff);
    sheet(out, 'door', F, d + 0.1, box4(-1.05, 1.05, TERRACE, 3.55), C.door);
    sheet(out, 'trim', F, d + 0.05, box4(-1.2, 1.2, 5.95, 6.35), C.buff);
    return;
  }
  const n = detail === 3 ? 18 : 10;
  const arch = (k) => roundArch(k, n).map(([a, b]) => [a, spring + b]);
  const band = (a, b) => [
    [-a, spring],
    ...arch(a).slice(1, -1),
    [a, spring],
    [b, spring],
    ...arch(b).reverse().slice(1, -1),
    [-b, spring],
  ];
  slab(out, 'stone', F, d, d + 0.12, band(1.52, r + 0.1), C.light);
  if (detail === 3) slab(out, 'stone', F, d + 0.12, d + 0.17, band(1.46, 1.32), C.deep);
  sheet(
    out,
    'stone',
    F,
    d + 0.04,
    [[-r - 0.1, spring - 0.24], [r + 0.1, spring - 0.24], ...arch(r + 0.1).reverse()],
    C.buff,
  );
  // Jambs with impost blocks
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-1.52, -1.06] : [1.06, 1.52];
    fbox(out, 'stone', F, a, b, TERRACE, spring - 0.22, d, d + 0.1, C.stone);
    fbox(out, 'stone', F, a - 0.05, b + 0.05, spring - 0.22, spring, d, d + 0.2, C.light, {
      bottom: true,
    });
  }
  if (detail === 3) {
    // Tracery of the carved panel
    slab(out, 'stone', F, d + 0.04, d + 0.09, [...arch(1.05), ...arch(0.93).reverse()], C.cream);
    for (const [u, y, k] of [
      [0, 4.22, 0.36],
      [-0.55, 4.02, 0.24],
      [0.55, 4.02, 0.24],
    ])
      slab(out, 'stone', F, d + 0.04, d + 0.08, disc(u, y, k, 12), C.cream, [
        disc(u, y, k - 0.07, 12),
      ]);
    // Garlands in the corners above the arch
    for (const s of [-1, 1])
      slab(
        out,
        'stone',
        F,
        d,
        d + 0.07,
        [
          [s * 0.95, 5.55],
          [s * 1.55, 5.62],
          [s * 1.58, 4.72],
          [s * 1.42, 4.95],
          [s * 1.22, 5.22],
        ],
        C.deep,
      );
  }
  const key = [
    [-0.13, 4.95],
    [0.13, 4.95],
    [0.22, 5.72],
    [-0.22, 5.72],
  ];
  slab(out, 'stone', F, d + 0.02, d + 0.26, key, C.light);
  slab(out, 'trim', F, d, d + 0.06, box4(-1.25, 1.25, 5.92, 6.36), C.buff);
  if (detail === 3)
    for (const y of [6.06, 6.22])
      sheet(out, 'dark', F, d + 0.09, box4(-1.05, 1.05, y - 0.03, y + 0.03), C.lattice);
  // Door of six panes in a white frame
  const [lo, hi] = [TERRACE, spring - 0.24];
  const panes = [];
  for (const [a, b] of [
    [-0.94, -0.44],
    [-0.32, 0.32],
    [0.44, 0.94],
  ]) {
    panes.push(box4(a, b, lo + 0.55, 2.62));
    panes.push(box4(a, b, 2.78, hi - 0.1));
  }
  slab(out, 'door', F, d + 0.02, d + 0.09, box4(-1.06, 1.06, lo, hi), C.door, panes);
  for (const g of panes) sheet(out, 'door', F, d + 0.03, g, C.lattice);
}

/** Bossed blocks on both edges of a door wall. */
function quoins(out, F, detail) {
  const [y0, y1] = [TERRACE + 0.75, PORCH.beam - 0.55];
  if (detail === 1) {
    for (const s of [-1, 1])
      sheet(out, 'stone', F, CORE.d + 0.04, box4(s * 1.98 - 0.22, s * 1.98 + 0.22, y0, y1), C.buff);
    return;
  }
  const n = 9;
  const p = (y1 - y0) / n;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++)
      fbox(
        out,
        'stone',
        F,
        s * 1.96 - 0.24,
        s * 1.96 + 0.24,
        y0 + i * p + 0.05,
        y0 + (i + 1) * p - 0.05,
        CORE.d,
        CORE.d + 0.1,
        C.buff,
        { bottom: true },
      );
    if (detail === 3)
      for (let i = 0; i <= n; i++)
        fbox(
          out,
          'stone',
          F,
          s * 1.96 - 0.29,
          s * 1.96 + 0.29,
          y0 + i * p - 0.05,
          y0 + i * p + 0.05,
          CORE.d,
          CORE.d + 0.15,
          C.deep,
          { bottom: true },
        );
  }
}

/** Beam, frieze and bracketed cornice over all four porticoes, with their gables. */
function entablature(out, detail) {
  const { d, beam, eave, apex } = PORCH;
  const [w, front] = [2.3, d + 0.33];
  const [reach, y1] = [0.46, eave - 0.24];
  const plan = around([
    [-w, 3],
    [-w, front],
    [w, front],
    [w, 3],
  ]);
  if (detail === 0) {
    const ring = around([
      [-w, w],
      [-w, front],
      [w, front],
    ]);
    walls(out, 'stone', ring, beam, y1, C.light);
    sweep(
      out,
      'stone',
      ring,
      [
        [0, y1],
        [reach, eave],
        [-0.4, eave],
      ],
      C.deep,
    );
  } else {
    sweep(
      out,
      'stone',
      plan,
      detail === 1
        ? [
            [0, beam],
            [0, 6.95],
          ]
        : [
            [0, beam],
            [0, beam + 0.17],
            [0.04, beam + 0.19],
            [0.04, beam + 0.33],
            [0.1, beam + 0.4],
            [0, 6.95],
          ],
      C.light,
    );
    walls(out, 'stone', plan, 6.95, 7.36, C.buff);
    sweep(
      out,
      'stone',
      plan,
      detail === 1
        ? [
            [0, 7.36],
            [reach, y1],
            [reach, eave],
            [-0.3, eave],
          ]
        : [
            [0, 7.36],
            [0.08, 7.4],
            [0.12, 7.5],
            [reach - 0.03, 7.52],
            [reach - 0.03, y1],
            [reach, eave],
            [-0.3, eave],
          ],
      C.light,
    );
  }
  for (const F of SIDES) {
    // Soffit between the columns and the door wall
    under(out, 'stone', F, -w, w, CORE.d - 0.1, front, beam, detail === 0 ? C.farBase : C.deep);
    if (detail > 0) {
      const n = detail === 3 ? 14 : detail === 2 ? 9 : 0;
      for (let i = 0; i < n; i++) {
        const u = -w + 0.05 + (i * (2 * w - 0.1)) / (n - 1);
        fbox(
          out,
          'stone',
          F,
          u - 0.08,
          u + 0.08,
          7.4,
          7.53,
          front + 0.06,
          front + reach - 0.08,
          C.deep,
          { bottom: true },
        );
      }
      if (detail === 3)
        for (let i = 0; i < 6; i++) {
          const m = -w + 0.38 + (i * (2 * w - 0.76)) / 5;
          const swag = [];
          for (let j = 0; j <= 6; j++)
            swag.push([m - 0.36 + j * 0.12, 7.28 - 0.17 * Math.sin((j / 6) * Math.PI)]);
          for (let j = 6; j >= 0; j--)
            swag.push([m - 0.36 + j * 0.12, 7.22 - 0.17 * Math.sin((j / 6) * Math.PI)]);
          slab(out, 'stone', F, front, front + 0.04, swag, C.deep);
        }
    }
    // Gable: sloping cornice, field behind it and the roof back to the shaft
    const e = w + reach + 0.06;
    const q = front + reach;
    const t = detail === 0 ? 0 : 0.26;
    const outer = [
      [-e, eave - 0.02],
      [e, eave - 0.02],
      [0, apex],
    ];
    const run = (apex - eave) / e;
    if (detail === 0) sheet(out, 'stone', F, q, outer, C.deep);
    else {
      const k = t * Math.hypot(1, run);
      const inner = [
        [-e + (k / run) * 1.0, eave + 0.001],
        [e - (k / run) * 1.0, eave + 0.001],
        [0, apex - k],
      ];
      slab(out, 'stone', F, front, q, outer, C.light, [inner]);
      sheet(out, 'stone', F, front + 0.02, inner, C.stone);
      const n = detail === 3 ? 7 : detail === 2 ? 4 : 0;
      for (const s of [-1, 1])
        for (let i = 0; i < n; i++) {
          const u = s * (0.22 + (i * (e - 1.25)) / Math.max(1, n - 1));
          const y = apex - k - run * Math.abs(u) - 0.09;
          fbox(
            out,
            'stone',
            F,
            u - 0.08,
            u + 0.08,
            y - 0.06,
            y + 0.12,
            front + 0.02,
            q - 0.1,
            C.deep,
            { bottom: true },
          );
        }
    }
    const lift = 0.01;
    const roof = (s) => {
      const a = F.P(0, apex + lift, q + 0.02);
      const b = F.P(s * (e + 0.02), eave + lift, q + 0.02);
      const c = F.P(s * (e + 0.02), eave + lift, e + 0.02);
      const z = F.P(0, apex + lift, 0);
      if (s > 0) quad4(out, 'stone', a, b, c, z, C.stone);
      else quad4(out, 'stone', a, z, c, b, C.stone);
    };
    roof(1);
    roof(-1);
    const p = F.P(0, 0, 3.72);
    if (detail > 0) {
      fbox(out, 'trim', F, -0.26, 0.26, apex - 0.12, apex + 0.16, 3.46, 3.98, C.cream);
      urn(out, p[0], p[2], apex + 0.16, 1.1, detail);
    }
  }
}

/** Paved eight-sided terrace with steps on its four main sides. */
function terrace(out, detail) {
  const [far, half] = [9.3, 3.4];
  const ring = around([
    [-half, far],
    [half, far],
  ]);
  walls(out, 'base', ring, FOOT, TERRACE, C.curb);
  deck(out, 'base', ring, TERRACE, C.paving);
  if (detail === 0) return;
  for (const F of SIDES) {
    const n = detail === 1 ? 1 : 2;
    for (let i = 1; i <= n; i++)
      fbox(
        out,
        'base',
        F,
        -half + 0.45,
        half - 0.45,
        FOOT,
        TERRACE - (TERRACE * i) / (n + 1),
        far,
        far + 0.36 * i,
        C.curb,
      );
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      const u = s * half;
      fbox(out, 'base', F, u - 0.36, u + 0.36, FOOT, TERRACE + 0.42, far - 0.36, far + 0.5, C.curb);
      if (detail === 3)
        fbox(
          out,
          'base',
          F,
          u - 0.42,
          u + 0.42,
          TERRACE + 0.42,
          TERRACE + 0.54,
          far - 0.42,
          far + 0.56,
          C.paving,
          { bottom: true },
        );
    }
  }
  // Low curbs on the oblique sides
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[2 * i + 1], ring[(2 * i + 2) % 8]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    fbox(out, 'base', G, 0.4, l - 0.4, FOOT, TERRACE + 0.22, -0.3, 0.02, C.curb);
  }
}

function build(out, detail) {
  terrace(out, detail);
  const core = around([
    [-CORE.u, CORE.d],
    [CORE.u, CORE.d],
  ]);
  if (detail === 0) {
    walls(out, 'stone', square(CORE.d - 0.1), FOOT, PORCH.beam, C.farBase);
    for (const F of SIDES) {
      sheet(out, 'door', F, CORE.d, box4(-1.05, 1.05, TERRACE, 3.6), C.door);
      for (const s of [-1, 1])
        fbox(
          out,
          'stone',
          F,
          s * PORCH.u - 0.3,
          s * PORCH.u + 0.3,
          TERRACE,
          PORCH.beam,
          PORCH.d - 0.3,
          PORCH.d + 0.3,
          C.buff,
        );
    }
  } else {
    walls(out, 'stone', core, FOOT, PORCH.beam + 0.2, C.stone);
    sweep(
      out,
      'stone',
      core,
      [
        [0.12, FOOT],
        [0.12, TERRACE + 0.6],
        [0.02, TERRACE + 0.7],
        [0, TERRACE + 0.7],
      ],
      C.deep,
    );
    for (const F of SIDES) {
      doorway(out, F, detail);
      quoins(out, F, detail);
      for (const s of [-1, 1]) column(out, F, s * PORCH.u, detail);
    }
  }
  entablature(out, detail);
  for (const s of STAGES) stage(out, s, detail);
  for (const F of SIDES) {
    clock(out, F, detail);
    if (detail === 0) {
      for (const [y0, y1, u] of [
        [10.6, 12.9, 0.55],
        [14.3, 15.9, 0.62],
      ])
        sheet(out, 'dark', F, 2.55, box4(-u, u, y0, y1), C.dark);
      fbox(out, 'stone', F, -1.05, 1.05, 13.3, 14.28, 2.4, 3.2, C.deep, { bottom: true });
      for (const s of [-1, 1])
        sheet(out, 'trim', F, 2.55, box4(s * 1.1 - 0.12, s * 1.1 + 0.12, 9.95, 17.6), C.cream);
      continue;
    }
    lowerWindow(out, F, detail);
    balcony(out, F, detail);
    for (const s of [-1, 1]) {
      monogram(out, F, s * 1.97, detail);
      corner(out, F, s, 2.62, 13.56, 2.62, 0.74, detail, true);
      corner(out, F, s, 2.51, 21.78, 2.51, 0.86, detail, false);
    }
  }
  belfry(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
