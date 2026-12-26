/** Rajwada, Indore: the seven-storey gate block, its two low wings and the ranges round the court. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.8 },
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  dark: { slot: 'window', localRef: 'palette:#4a4440', name: 'Shaded opening', roughness: 0.9 },
};

const REF = 'palette:#ffffff';
const C = {
  basalt: rgb('8d857a'),
  basaltLight: rgb('9c9387'),
  carved: rgb('a88c7a'),
  cream: rgb('e4d3a2'),
  frame: rgb('ece0bb'),
  timber: rgb('7b423b'),
  timberLight: rgb('8c5049'),
  shutter: rgb('84443e'),
  slab: rgb('b9ad92'),
  coping: rgb('cbbd98'),
  arcade: rgb('b8937a'),
  arcadeLight: rgb('cbab90'),
  roof: rgb('a59c8c'),
  door: rgb('8a5b3b'),
  doorDark: rgb('6d452e'),
  dark: rgb('4a433e'),
  farCream: rgb('cfb891'),
  farStone: rgb('8c8076'),
  farWing: rgb('d9c89a'),
  shade: rgb('86695a'),
};

// Heights above the pavement at the gate: ledges, galleries, eaves.
const H = [0, 4.4, 7.7, 12, 16.7, 20.8, 25, 29.7];
const FOOT = -3;
const A = 15.5;
const BACK = -11.2;
/** The court lies above the pavement at the gate: the ground rises to the west. */
const COURT = 2.3;
const RECESS = -1.2;
const CENTER = -0.2;
const BAY = { x: 9.1, half: 1.03, diagonal: 1.45, front: 2.6 };
const inner = BAY.x - BAY.half - BAY.diagonal;
const outer = BAY.x + BAY.half + BAY.diagonal;
const shoulder = BAY.front - BAY.diagonal;

const mirror = (points) => points.map(([x, z]) => [-x, z]).reverse();
const bayRight = [
  [inner, RECESS],
  [inner, shoulder],
  [BAY.x - BAY.half, BAY.front],
  [BAY.x + BAY.half, BAY.front],
  [outer, shoulder],
  [outer, 0],
];
const step = [
  [-3, RECESS],
  [-3, CENTER],
  [3, CENTER],
  [3, RECESS],
];
const closeRing = (front, x) => [...front, [x, BACK], [-x, BACK]];
const front = (center) => [...mirror(bayRight), ...center, ...bayRight];
const blockRing = (center) => closeRing([[-A, 0], ...front(center), [A, 0]], A);

/** The bays stand on round drums. */
function drumLine(n) {
  const radius = 2.85;
  const arc = [];
  const from = Math.PI - 0.12;
  for (let i = 0; i <= n; i++) {
    const t = from - (i / n) * (from - 0.12);
    arc.push([BAY.x + radius * Math.cos(t), -0.1 + radius * Math.sin(t)]);
  }
  return [[arc[0][0], RECESS], ...arc, [arc[n][0], 0]];
}
const drumRing = (n) => closeRing([[-A, 0], ...mirror(drumLine(n)), ...drumLine(n), [A, 0]], A);
const drumLines = (n) => {
  const right = [...drumLine(n), [A, 0], [A, -0.7]];
  return [mirror(right), right];
};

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

/** Raised plaster surround with a shuttered or dark opening. */
function creamWindow(
  out,
  F,
  u,
  y,
  w,
  h,
  detail,
  { dark = false, blind = false, head = 'round' } = {},
) {
  const inside = blind ? 'plaster' : dark ? 'dark' : 'timber';
  const color = blind ? C.cream : dark ? C.dark : C.shutter;
  if (detail < 2) {
    if (!blind) sheet(out, inside, F, 0.05, box4(u - w / 2, u + w / 2, y, y + h), color);
    return;
  }
  const n = detail === 3 ? 8 : 4;
  const hole = gap(u, y, w, h, dark || blind ? 'round' : 'flat', n);
  const frame =
    head === 'flat'
      ? box4(u - w / 2 - 0.3, u + w / 2 + 0.3, y - 0.18, y + h + 0.32)
      : gap(u, y - 0.18, w + 0.62, h + 0.72, 'round', n);
  slab(out, 'trim', F, 0, 0.14, frame, C.frame, [hole]);
  sheet(out, inside, F, 0.03, hole, color);
  if (detail === 3 && !dark && !blind) {
    fbox(out, 'timber', F, u - 0.035, u + 0.035, y, y + h, 0.03, 0.1, C.timberLight);
    for (const k of [0.33, 0.66])
      fbox(
        out,
        'timber',
        F,
        u - w / 2,
        u + w / 2,
        y + h * k - 0.03,
        y + h * k + 0.03,
        0.03,
        0.08,
        C.timberLight,
      );
  }
}
/** Carved stone niche with a cusped head and a smaller opening. */
function stoneWindow(out, F, u, y, w, h, detail, { shutters = false } = {}) {
  const inside = shutters ? 'timber' : 'dark';
  const color = shutters ? C.shutter : C.dark;
  if (detail < 2) {
    sheet(out, inside, F, 0.05, box4(u - w / 2, u + w / 2, y, y + h), color);
    return;
  }
  const n = detail === 3 ? 4 : 1;
  const hole = gap(u, y, w, h, 'round', detail === 3 ? 6 : 4);
  slab(out, 'sandstone', F, 0, 0.05, gap(u, y - 0.45, w + 1, h + 1.15, 'cusped', n), C.carved, [
    hole,
  ]);
  sheet(out, inside, F, 0.02, hole, color);
  if (detail === 3)
    fbox(
      out,
      'basalt',
      F,
      u - w / 2 - 0.15,
      u + w / 2 + 0.15,
      y - 0.16,
      y,
      0.05,
      0.2,
      C.basaltLight,
    );
}

/** Small arch with a rounded top that stands on every parapet. */
function crest(out, F, u, y, w, h, detail) {
  if (detail < 1) return;
  const n = detail === 3 ? 8 : detail === 2 ? 5 : 3;
  const shape = gap(u, y, w, h, 'round', n);
  const hole = detail > 1 ? [gap(u, y + 0.3, w * 0.45, h * 0.58, 'round', n)] : [];
  slab(out, 'trim', F, -0.5, 0, shape, C.frame, hole, { back: true });
}

/** Timber gallery: soffit on brackets, pierced rail, floor. */
function gallery(out, ring, y, detail) {
  if (detail === 0) {
    sweep(
      out,
      'timber',
      ring,
      [
        [0, y - 1.15],
        [0.85, y - 0.7],
        [0.85, y],
        [0, y],
      ],
      C.timber,
    );
    return;
  }
  sweep(
    out,
    'timber',
    ring,
    [
      [0, y - 1.35],
      [0.2, y - 1.2],
      [0.72, y - 0.8],
      [0.9, y - 0.78],
      [0.9, y - 0.02],
      [0.96, y],
      [0, y + 0.02],
    ],
    C.timber,
  );
  if (detail < 2) return;
  const line = offset(ring, 0.9);
  for (let i = 0; i < line.length; i++) {
    const F = wallFace(line[i], line[(i + 1) % line.length]);
    if (F.length < 0.7) continue;
    // Rows of pierced squares in the rail.
    const n = Math.max(1, Math.round(F.length / (detail === 3 ? 0.42 : 1.1)));
    const p = F.length / n;
    const k = detail === 3 ? 0.13 : 0.4;
    for (let j = 0; j < n; j++)
      sheet(
        out,
        'dark',
        F,
        0.03,
        box4((j + 0.5) * p - k, (j + 0.5) * p + k, y - 0.55, y - 0.25),
        C.dark,
      );
    if (detail === 3)
      for (let j = 0; j <= n; j += 2)
        fbox(
          out,
          'timber',
          F,
          j * p - 0.06,
          j * p + 0.06,
          y - 1.12,
          y - 0.76,
          -0.62,
          -0.1,
          C.timberLight,
          { bottom: true },
        );
  }
}
/** Sloping stone slab carried round the wall. */
const chajja = (out, ring, y, reach, detail) =>
  sweep(
    out,
    'basalt',
    ring,
    detail === 0
      ? [
          [0, y - 0.35],
          [reach, y - 0.4],
          [0, y],
        ]
      : [
          [0, y - 0.5],
          [0.3, y - 0.42],
          [reach, y - 0.5],
          [reach, y - 0.4],
          [0.2, y],
          [0, y],
        ],
    C.basaltLight,
  );

const bayFaces = (sign) => {
  const p = sign > 0 ? bayRight : mirror(bayRight);
  return [0, 1, 2, 3, 4].map((i) => wallFace(p[i], p[i + 1]));
};
const post = (out, F, u, y0, y1, w = 0.24) =>
  fbox(out, 'timber', F, u - w / 2, u + w / 2, y0, y1, 0, 0.1, C.timber);

/** Projecting stone balcony with slim columns and arched openings. */
function jharokha(out, F, u, w, y0, y1, reach, arches, detail, color = C.carved) {
  const [a, b] = [u - w / 2, u + w / 2];
  const sill = y0 + (y1 - y0) * 0.36;
  const top = y1 - 0.42;
  // Corbelled foot
  for (const [d, lo, hi] of [
    [reach * 0.55, y0, y0 + (sill - y0) * 0.45],
    [reach, y0 + (sill - y0) * 0.45, sill],
  ])
    fbox(out, 'sandstone', F, a + (reach - d) * 0.4, b - (reach - d) * 0.4, lo, hi, 0, d, color, {
      bottom: true,
    });
  if (detail === 1) {
    fbox(out, 'dark', F, a + 0.1, b - 0.1, sill, top, 0, reach - 0.12, C.dark);
    const n = Math.min(arches.length + 1, 5);
    for (let i = 0; i < n; i++) {
      const x = a + 0.12 + ((w - 0.24) * i) / (n - 1);
      fbox(out, 'sandstone', F, x - 0.09, x + 0.09, sill, top, reach - 0.12, reach, color);
    }
  } else {
    sheet(out, 'dark', F, 0.04, box4(a + 0.05, b - 0.05, sill, top), C.dark);
    const total = arches.reduce((s, v) => s + v, 0);
    let x = a;
    const holes = arches.map((v) => {
      const g = (v / total) * w;
      const hole = gap(
        x + g / 2,
        sill + 0.001,
        g - 0.17,
        (top - sill) * 0.93,
        'round',
        detail === 3 ? 8 : 4,
      );
      x += g;
      return hole;
    });
    slab(out, 'sandstone', F, reach - 0.16, reach, box4(a, b, sill, top), color, holes, {
      back: detail === 3,
    });
    for (const [s, e] of [
      [a, a + 0.14],
      [b - 0.14, b],
    ])
      fbox(out, 'sandstone', F, s, e, sill, top, 0, 0.16, color);
    // Solid rail panels between the columns
    fbox(
      out,
      'sandstone',
      F,
      a + 0.02,
      b - 0.02,
      sill,
      sill + 0.42,
      reach - 0.12,
      reach + 0.04,
      C.arcadeLight,
    );
    if (detail === 3)
      for (let i = 0; i <= Math.round(w / 0.45); i++) {
        const p = a + 0.08 + ((w - 0.16) * i) / Math.round(w / 0.45);
        fbox(
          out,
          'sandstone',
          F,
          p - 0.06,
          p + 0.06,
          y0 + (sill - y0) * 0.1,
          y0 + (sill - y0) * 0.45,
          reach * 0.55,
          reach * 0.92,
          color,
          { bottom: true },
        );
      }
  }
  fbox(out, 'sandstone', F, a - 0.05, b + 0.05, top, y1 - 0.12, 0, reach + 0.05, color, {
    bottom: true,
  });
  fbox(out, 'basalt', F, a - 0.28, b + 0.28, y1 - 0.12, y1, 0, reach + 0.38, C.basaltLight, {
    bottom: true,
  });
}

/** Round stone balcony with a small ribbed dome. */
function roundJharokha(out, x, z, y0, y1, r, detail) {
  const n = detail === 3 ? 12 : 8;
  const rotation = Math.PI / n;
  const sill = y0 + 1.75;
  const top = y1 - 0.95;
  const ring = (y, k) => [y, r * k, r * k];
  lathe(
    out,
    'sandstone',
    [x, z],
    [ring(y0, 0.12), ring(y0 + 0.75, 0.75), ring(y0 + 0.8, 1), ring(sill, 1)],
    n,
    C.carved,
    { rotation, capTop: true },
  );
  lathe(out, 'dark', [x, z], [ring(sill, 0.78), ring(top, 0.78)], n, C.dark, {
    rotation,
    capTop: false,
  });
  if (detail > 1)
    for (let i = 0; i < n; i++) {
      const t = rotation + (i / n) * Math.PI * 2;
      if (Math.sin(t) < -0.2) continue;
      lathe(
        out,
        'sandstone',
        [x + r * 0.92 * Math.cos(t), z + r * 0.92 * Math.sin(t)],
        [
          [sill, 0.07, 0.07],
          [top, 0.07, 0.07],
        ],
        4,
        C.carved,
        { capTop: false },
      );
    }
  lathe(
    out,
    'sandstone',
    [x, z],
    [
      ring(top, 0.7),
      ring(top, 1.02),
      ring(top + 0.2, 1.02),
      ring(top + 0.24, 1.35),
      ring(top + 0.32, 1.32),
      ring(top + 0.36, 0.86),
      ring(top + 0.75, 0.8),
      ring(y1, 0.3),
    ],
    n,
    C.carved,
    { rotation },
  );
}

/** Glazed timber balcony under a curved roof. */
function timberBalcony(out, F, u, w, y0, y1, reach, units, detail) {
  const [a, b] = [u - w / 2, u + w / 2];
  const sill = y0 + 0.95;
  const eave = y1 - 0.75;
  fbox(out, 'timber', F, a, b, y0, eave, 0, reach, C.timberLight, { bottom: true });
  const cell = w / units;
  const n = detail === 3 ? 8 : detail === 2 ? 5 : 2;
  for (let i = 0; i < units; i++) {
    const m = a + (i + 0.5) * cell;
    // Curved roof over each unit
    const arc = [];
    for (let k = 0; k <= n; k++) {
      const t = Math.PI - (k / n) * Math.PI;
      arc.push([m + (cell / 2 + 0.06) * Math.cos(t), eave + 0.72 * Math.sin(t)]);
    }
    slab(out, 'timber', F, 0, reach + 0.12, arc, C.timber);
    const openings = units > 1 ? [0] : [-0.31, 0, 0.31];
    const each = detail < 2 ? [0] : openings;
    for (const k of each) {
      const g = detail < 2 ? cell * 0.62 : units > 1 ? cell * 0.46 : cell * (k ? 0.2 : 0.3);
      const shape =
        detail < 2
          ? box4(m - g / 2, m + g / 2, sill, eave - 0.15)
          : gap(m + k * cell, sill, g, eave - sill - 0.05, 'round', n);
      sheet(out, 'dark', F, reach + 0.04, shape, C.dark);
    }
    if (detail > 1) {
      fbox(
        out,
        'timber',
        F,
        m - cell / 2 - 0.04,
        m - cell / 2 + 0.08,
        y0 + 0.2,
        eave,
        reach,
        reach + 0.1,
        C.timber,
      );
      fbox(
        out,
        'timber',
        F,
        m + cell / 2 - 0.08,
        m + cell / 2 + 0.04,
        y0 + 0.2,
        eave,
        reach,
        reach + 0.1,
        C.timber,
      );
    }
  }
  if (detail === 3)
    for (let i = 0; i <= units * 2; i++) {
      const p = a + 0.15 + ((w - 0.3) * i) / (units * 2);
      fbox(out, 'timber', F, p - 0.08, p + 0.08, y0 - 0.45, y0, 0, reach * 0.7, C.timber, {
        bottom: true,
      });
    }
}

function gate(out, detail) {
  const F = facade([0, RECESS], [1, 0]);
  if (detail < 2) {
    fbox(out, 'basalt', F, -3.2, 3.2, FOOT, 7.1, 0, 0.35, C.basaltLight);
    sheet(out, 'timber', F, 0.4, gap(0, 0, 4.4, 6.4, 'round', detail ? 5 : 3), C.door);
    return;
  }
  const n = detail === 3 ? 5 : 2;
  const hole = gap(0, 0, 4.7, 6.5, 'cusped', n);
  slab(out, 'basalt', F, 0, 0.5, box4(-3.25, 3.25, 0, 7.1), C.basaltLight, [hole]);
  fbox(out, 'basalt', F, -3.25, 3.25, FOOT, 0, 0, 0.5, C.basaltLight);
  sheet(out, 'timber', F, 0.06, hole, C.door);
  fbox(out, 'timber', F, -0.06, 0.06, 0, 6.2, 0.06, 0.2, C.doorDark);
  const xs = detail === 3 ? [-1.7, -1.15, -0.6, 0.6, 1.15, 1.7] : [-1.2, 1.2];
  for (const x of xs) fbox(out, 'timber', F, x - 0.05, x + 0.05, 0, 5, 0.06, 0.14, C.doorDark);
  for (let y = 0.7; y < 5; y += detail === 3 ? 0.62 : 1.4)
    fbox(out, 'timber', F, -2, 2, y - 0.05, y + 0.05, 0.06, 0.12, C.doorDark);
}

function centerBalconies(out, detail) {
  const F = facade([0, RECESS], [1, 0]);
  if (detail === 0) {
    fbox(out, 'dark', F, -3.3, 3.3, 9.4, 11.3, 0, 1.1, C.farStone, { bottom: true });
    fbox(out, 'timber', F, -6.2, 6.2, 12.7, 15.5, 0, 1, C.timber, { bottom: true });
    return;
  }
  for (const u of [-5, 5]) jharokha(out, F, u, 2.4, 4.2, 7.5, 1, [1, 2, 1], detail);
  jharokha(out, F, 0, 6.6, 8.1, 11.7, 1.25, [1, 1.7, 1, 1, 1, 1.7, 1], detail);
  for (const x of [-5, 5]) roundJharokha(out, x, RECESS + 0.45, 8, 12.1, 0.95, detail);
  timberBalcony(out, F, 0, 6.2, 12.75, 15.75, 1.1, 3, detail);
  for (const u of [-5.05, 5.05]) timberBalcony(out, F, u, 2.4, 12.75, 15.6, 1.1, 1, detail);
}

function frontWindows(out, detail) {
  const mid = facade([0, CENTER], [1, 0]);
  const wall = facade([0, RECESS], [1, 0]);
  for (const sign of [-1, 1]) {
    const faces = bayFaces(sign);
    const turret = facade([sign * 13.54, 0], [1, 0]);
    for (const [k, F] of faces.entries()) {
      const u = F.length / 2;
      const narrow = k === 0 || k === 4;
      if (narrow && F.length < 1.4 && detail < 2) continue;
      if (narrow) {
        if (detail < 2) continue;
        for (const y of [H[3], H[4], H[5]])
          creamWindow(out, F, u, y + 1.15, 0.55, 1.75, detail, { blind: true });
        continue;
      }
      stoneWindow(out, F, u, H[1] + 0.95, 1, 1.35, detail, { shutters: true });
      stoneWindow(out, F, u, H[2] + 1.5, 0.75, 1.3, detail);
      creamWindow(out, F, u, H[3] + 0.95, 1.3, 2.25, detail, { head: 'flat' });
      creamWindow(out, F, u, H[4] + 0.75, 1.05, 1.95, detail);
      creamWindow(out, F, u, H[5] + 0.7, 1.05, 1.95, detail);
    }
    if (detail > 1)
      for (const p of (sign > 0 ? bayRight : mirror(bayRight)).slice(1, 5).entries()) {
        const F = faces[p[0]];
        for (const [y0, y1] of [
          [H[3] + 0.6, H[4] - 1.3],
          [H[4], H[5] - 1.3],
          [H[5], H[6] - 0.7],
        ])
          post(out, F, F.length - 0.13, y0, y1, 0.22);
      }
    // Corner turret: dark arched openings
    stoneWindow(out, turret, 0, H[1] + 0.6, 0.95, 1.9, detail);
    stoneWindow(out, turret, 0, H[2] + 1.5, 0.75, 1.3, detail);
    creamWindow(out, turret, 0, H[3] + 1.5, 0.7, 1.1, detail, { dark: true });
    for (const y of [H[4] + 0.95, H[5] + 0.95, H[6] + 1.25])
      creamWindow(out, turret, 0, y, 0.95, 1.6, detail, { dark: true });
    for (const y of [H[4], H[5]]) {
      creamWindow(out, wall, sign * 4.9, y + 0.7, 1.35, 2.05, detail);
      if (detail > 1) for (const u of [3.35, 6.4]) post(out, wall, sign * u, y, y + 2.9, 0.2);
    }
  }
  for (const [u, w] of [
    [-1.95, 0.8],
    [0, 1.2],
    [1.95, 0.8],
  ])
    creamWindow(out, mid, u, H[4] + 0.7, w, u ? 1.8 : 2.1, detail);
  // Timber panels in the middle of the sixth floor
  if (detail > 0) fbox(out, 'timber', mid, -3, 3, H[5], H[6] - 0.65, 0, 0.08, C.timber);
  if (detail > 1) {
    slab(out, 'timber', mid, 0.08, 0.2, gap(0, H[5] + 0.1, 2.3, 2.9, 'round', 6), C.timberLight);
    for (const u of [-2.2, 2.2]) {
      fbox(
        out,
        'timber',
        mid,
        u - 0.55,
        u + 0.55,
        H[5] + 0.2,
        H[5] + 2.7,
        0.08,
        0.16,
        C.timberLight,
      );
      sheet(out, 'dark', mid, 0.2, gap(u, H[5] + 0.75, 0.32, 1.6, 'round', 4), C.dark);
    }
  }
}

function sideWalls(out, detail) {
  if (detail === 0) return;
  for (const sign of [-1, 1]) {
    const F = sign > 0 ? wallFace([A, 0], [A, BACK]) : wallFace([-A, BACK], [-A, 0]);
    const cell = F.length / 4;
    for (let i = 0; i < 4; i++) {
      const u = (i + 0.5) * cell;
      const nearFront = sign > 0 ? i === 0 : i === 3;
      for (const y of [H[4], H[5]])
        if (nearFront || detail > 1)
          creamWindow(
            out,
            F,
            u,
            y + 0.85,
            0.95,
            1.95,
            detail,
            nearFront ? { dark: true } : { blind: true },
          );
      if (nearFront) creamWindow(out, F, u, H[6] + 1.2, 0.8, 1.7, detail, { dark: true });
      if (i === (sign > 0 ? 3 : 0))
        creamWindow(out, F, u, H[6] + 1, 0.8, 2, Math.min(detail, 2), { head: 'flat' });
    }
    if (detail > 1)
      for (let i = 0; i <= 4; i++) {
        const u = Math.min(F.length - 0.13, Math.max(0.13, i * cell));
        for (const [y0, y1] of [
          [H[4], H[5] - 1.35],
          [H[5], H[6] - 0.7],
          [H[6], H[7] - 0.6],
        ])
          post(out, F, u, y0, y1, 0.22);
      }
  }
  // Court side: evenly spaced shuttered windows (no open photograph shows this wall)
  const B = facade([0, BACK], [-1, 0]);
  const n = detail === 1 ? 5 : 7;
  for (let i = 0; i < n; i++) {
    const u = -12.6 + (25.2 * i) / (n - 1);
    if (Math.abs(u) > 3) creamWindow(out, B, u, 2.2, 1.1, 1.5, detail);
    for (const y of [H[1], H[2] + 0.4, H[3], H[4], H[5]])
      creamWindow(out, B, u, y + 0.95, 1.1, 1.9, detail);
  }
  sheet(out, 'timber', B, 0.05, gap(0, 0, 4.2, 6, 'round', detail === 3 ? 10 : 5), C.door);
}

function pavilion(out, detail) {
  const ring = rect(-3, 3, -5.4, CENTER);
  const y1 = 30.2;
  walls(out, 'timber', ring, H[6], y1, C.timber);
  sweep(
    out,
    'trim',
    ring,
    detail === 0
      ? [
          [0, y1 - 0.2],
          [0.55, y1 + 0.3],
          [0.55, y1 + 0.9],
          [0, y1 + 0.95],
        ]
      : [
          [0, y1 - 0.3],
          [0.5, y1 - 0.05],
          [0.55, y1 + 0.35],
          [0.2, y1 + 0.45],
          [0.2, y1 + 1],
          [-0.25, y1 + 1],
          [-0.25, y1 + 0.5],
        ],
    C.coping,
  );
  deck(
    out,
    'roof',
    offset(ring, detail === 0 ? 0 : -0.25),
    y1 + (detail === 0 ? 0.95 : 0.5),
    C.roof,
  );
  const F = facade([0, CENTER], [1, 0]);
  for (const u of [-1.95, 0, 1.95]) {
    const w = u ? 1.1 : 1.4;
    if (detail > 1) {
      const hole = box4(u - w / 2 + 0.2, u + w / 2 - 0.2, H[6] + 0.65, H[6] + 3.1);
      slab(
        out,
        'trim',
        F,
        0,
        0.16,
        gap(u, H[6] + 0.45, w + 0.25, 3.6, 'round', detail === 3 ? 8 : 4),
        C.frame,
        [hole],
      );
      sheet(out, 'timber', F, 0.03, hole, C.shutter);
      sheet(
        out,
        'dark',
        F,
        0.07,
        box4(u - w / 2 + 0.24, u + w / 2 - 0.24, H[6] + 2.6, H[6] + 3.05),
        C.dark,
      );
    } else if (detail === 1)
      sheet(out, 'trim', F, 0.05, box4(u - w / 2, u + w / 2, H[6] + 0.45, H[6] + 3.7), C.cream);
    crest(
      out,
      facade([0, CENTER + 0.1], [1, 0]),
      u,
      y1 + 0.9,
      u ? 1.15 : 1.35,
      u ? 1.6 : 1.9,
      detail,
    );
  }
  if (detail > 0)
    for (const S of [wallFace([3, CENTER], [3, -5.4]), wallFace([-3, -5.4], [-3, CENTER])])
      for (const u of [1.3, 3.9]) {
        sheet(out, 'plaster', S, 0.05, box4(u - 0.95, u + 0.95, H[6] + 0.45, H[6] + 4), C.cream);
        if (detail > 1)
          sheet(out, 'timber', S, 0.1, box4(u - 0.4, u + 0.4, H[6] + 1, H[6] + 3), C.shutter);
      }
  if (detail > 1)
    fbox(
      out,
      'timber',
      facade([0, -2.8], [1, 0]),
      -0.05,
      0.05,
      y1 + 0.45,
      y1 + 5.2,
      0,
      0.1,
      C.slab,
    );
}

function block(out, detail) {
  const stone = detail === 0 ? C.farStone : C.basalt;
  const cream = detail === 0 ? C.farCream : C.cream;
  const plain = blockRing([]);
  const stepped = blockRing(step);
  const drum = detail === 0 ? plain : drumRing([0, 6, 10, 16][detail]);
  walls(out, 'basalt', drum, FOOT, H[1], stone);
  walls(out, 'basalt', plain, H[1], H[3], stone);
  walls(out, 'plaster', plain, H[3], H[4] - 0.4, cream);
  walls(out, 'plaster', stepped, H[4] - 0.4, H[6], cream);
  // The stepped middle hangs over the balconies below it
  const F = facade([0, RECESS], [1, 0]);
  quad4(
    out,
    'timber',
    F.P(-3, H[4] - 0.4, 0),
    F.P(3, H[4] - 0.4, 0),
    F.P(3, H[4] - 0.4, 1),
    F.P(-3, H[4] - 0.4, 1),
    C.timber,
  );
  if (detail > 0)
    for (const line of drumLines([0, 6, 10, 16][detail]))
      run(
        out,
        'basalt',
        line,
        [
          [-0.2, H[1] - 0.25],
          [0.22, H[1] - 0.12],
          [0.22, H[1] + 0.05],
          [-0.3, H[1] + 0.1],
        ],
        C.basaltLight,
      );
  if (detail > 0) chajja(out, plain, H[2], 0.95, detail);
  chajja(out, plain, H[3], 1.05, detail);
  if (detail > 0)
    sweep(
      out,
      'plaster',
      plain,
      [
        [0.06, H[3] - 0.02],
        [0.24, H[3] + 0.05],
        [0.24, H[3] + 0.6],
        [0, H[3] + 0.7],
      ],
      C.slab,
    );
  gallery(out, stepped, H[4], detail);
  gallery(out, stepped, H[5], detail);
  // Eaves and parapet of the main roof
  sweep(
    out,
    'trim',
    stepped,
    detail === 0
      ? [
          [0, H[6] - 0.6],
          [1.15, H[6] - 0.5],
          [0, H[6] + 0.05],
        ]
      : [
          [0, H[6] - 0.65],
          [1.2, H[6] - 0.62],
          [1.22, H[6] - 0.5],
          [0, H[6] + 0.05],
        ],
    C.slab,
  );
  const main = closeRing(front([]), outer);
  const top = H[6] + 1.45;
  sweep(
    out,
    'trim',
    main,
    detail === 0
      ? [
          [0, H[6]],
          [0, top],
          [-0.4, top],
          [-0.4, H[6] + 0.3],
        ]
      : [
          [0, H[6]],
          [0, top - 0.25],
          [0.14, top - 0.15],
          [0.14, top],
          [-0.42, top],
          [-0.42, H[6] + 0.3],
        ],
    C.coping,
  );
  deck(out, 'roof', offset(main, detail === 0 ? -0.4 : -0.42), H[6] + 0.3, C.roof);
  for (const sign of [-1, 1]) {
    const ring = sign > 0 ? rect(outer, A, BACK, 0) : rect(-A, -outer, BACK, 0);
    walls(out, 'plaster', ring, H[6], H[7], cream);
    sweep(
      out,
      'trim',
      ring,
      detail === 0
        ? [
            [0, H[7] - 0.5],
            [0.7, H[7] - 0.1],
            [0.7, H[7] + 0.4],
            [0, H[7] + 1],
          ]
        : [
            [0, H[7] - 0.6],
            [0.3, H[7] - 0.5],
            [0.75, H[7] - 0.05],
            [0.75, H[7] + 0.2],
            [0.1, H[7] + 0.35],
            [0.1, H[7] + 1],
            [-0.25, H[7] + 1],
            [-0.25, H[7] + 0.4],
          ],
      C.coping,
    );
    deck(
      out,
      'roof',
      offset(ring, detail === 0 ? 0 : -0.25),
      H[7] + (detail === 0 ? 1 : 0.4),
      C.roof,
    );
    if (detail > 0)
      sweep(
        out,
        'timber',
        ring,
        [
          [0, H[7] - 1],
          [0.07, H[7] - 0.98],
          [0.07, H[7] - 0.5],
          [0, H[7] - 0.45],
        ],
        C.timber,
      );
    crest(out, facade([sign * 13.54, 0], [1, 0]), 0, H[7] + 0.9, 1.5, 1.9, detail);
    crest(out, facade([sign * (BAY.x - 0.1), BAY.front], [1, 0]), 0, top - 0.05, 1.6, 1.9, detail);
    crest(out, facade([sign * 4.9, RECESS + 0.05], [1, 0]), 0, top - 0.05, 1.5, 1.8, detail);
  }
  centerBalconies(out, detail);
  gate(out, detail);
  if (detail > 0) frontWindows(out, detail);
  sideWalls(out, detail);
  pavilion(out, detail);
}

/** Low wing beside the gate block, with a round turret at its far end. */
function wing(out, sign, x1, turret, windows, detail) {
  const x0 = A - 0.02;
  const front = -0.6;
  const back = -11;
  const ring = sign > 0 ? rect(x0, x1, back, front) : rect(-x1, -x0, back, front);
  const cream = detail === 0 ? C.farWing : C.cream;
  walls(out, 'basalt', ring, FOOT, 4.7, C.basalt);
  walls(out, 'plaster', ring, 4.7, 12.7, cream);
  sweep(
    out,
    'trim',
    ring,
    detail === 0
      ? [
          [0, 12.7],
          [0, 13.2],
          [-0.4, 13.2],
          [-0.4, 12],
        ]
      : [
          [0, 12.7],
          [0.14, 12.8],
          [0.14, 13.2],
          [-0.4, 13.2],
          [-0.4, 12],
        ],
    C.coping,
  );
  deck(out, 'roof', offset(ring, -0.4), 12, C.roof);
  if (detail > 0) {
    sweep(
      out,
      'trim',
      ring,
      [
        [0, 4.6],
        [0.25, 4.7],
        [0.25, 4.95],
        [0, 5.15],
      ],
      C.slab,
    );
    sweep(
      out,
      'trim',
      ring,
      [
        [0, 9.8],
        [0.3, 10],
        [0.3, 10.2],
        [0, 10.4],
      ],
      C.slab,
    );
  }
  const F = facade([0, front], [1, 0]);
  if (detail > 0)
    for (const [x, w] of windows) {
      creamWindow(out, F, sign * x, 6.3, w, 2.5, detail, { dark: true });
      if (detail > 1)
        creamWindow(out, F, sign * x, 10.7, Math.min(w, 0.9), 1.3, detail, {
          blind: x > 18,
          dark: x <= 18,
        });
      if (x < 21)
        sheet(out, 'dark', F, 0.04, box4(sign * x - 0.5, sign * x + 0.5, 1.6, 3.2), C.dark);
    }
  // End turret
  const [cx, cz, r] = turret;
  const n = [6, 10, 14, 20][detail];
  const ringAt = (y, k = 1) => [y, r * k, r * k];
  const at = [sign * cx, cz];
  lathe(out, 'basalt', at, [ringAt(FOOT), ringAt(4.7)], n, C.basalt, { capTop: false });
  if (detail === 0) {
    lathe(out, 'plaster', at, [ringAt(4.7), ringAt(15)], n, cream);
    return;
  }
  lathe(out, 'plaster', at, [ringAt(4.7), ringAt(13.6)], n, cream, { capTop: false });
  for (const [y, k] of [
    [4.7, 1.09],
    [9.9, 1.09],
    [13.6, 1.18],
  ])
    lathe(
      out,
      'trim',
      at,
      [ringAt(y - 0.1, 0.98), ringAt(y, k), ringAt(y + 0.25, k), ringAt(y + 0.45, 0.98)],
      n,
      C.slab,
      { capTop: false },
    );
  lathe(
    out,
    'trim',
    at,
    [ringAt(13.95), ringAt(15.2), ringAt(15.2, 0.86), ringAt(14.2, 0.86)],
    n,
    C.coping,
    { capTop: false },
  );
  lathe(out, 'roof', at, [ringAt(14.15, 0.9), ringAt(14.2, 0.9)], n, C.roof);
  for (const t of [-0.75, 0, 0.75]) {
    const p = [at[0] + r * 0.985 * Math.sin(t), at[1] + r * 0.985 * Math.cos(t)];
    const G = facade(p, [Math.cos(t), -Math.sin(t)]);
    if (t === 0) creamWindow(out, G, 0, 6.5, 0.95, 2, Math.min(detail, 2), { dark: true });
    else if (detail > 1) creamWindow(out, G, 0, 6.5, 0.7, 2, detail, { blind: true });
  }
}

/** The same builder, everything raised by dy. */
const raised = (out, dy) => {
  const up = (points) => points.map(([x, y, z]) => [x, y + dy, z]);
  return {
    addQuad: (s, r, p, ...rest) => out.addQuad(s, r, up(p), ...rest),
    addTriangle: (s, r, p, ...rest) => out.addTriangle(s, r, up(p), ...rest),
    addConvexPolygon: (s, r, p, ...rest) => out.addConvexPolygon(s, r, up(p), ...rest),
  };
};

/** Two storeys of round arches with a balustrade, opposite the gate across the court. */
function court(out, detail) {
  const west = rect(-28, 12, -49.6, -33.6);
  const south = rect(-42.2, -28.02, -35, -10.6);
  const link = rect(-40.6, -28.02, -49.6, -34.98);
  const top = 11.6;
  const stone = detail === 0 ? rgb('a08370') : C.arcade;
  const plinth = 0.9;
  if (detail < 2) walls(out, 'sandstone', west, FOOT, top, stone);
  else {
    // The arcade is open: a gallery 3.2 m deep in front of the rooms
    const rooms = rect(-28, 12, -49.6, -36.8);
    walls(out, 'sandstone', rooms, FOOT, top - 0.2, C.shade);
    const floor = rect(-28, 12, -36.8, -33.6);
    walls(out, 'sandstone', floor, FOOT, plinth, stone);
    deck(out, 'sandstone', floor, plinth, C.arcadeLight);
    for (const [a, b] of [
      [-28, -27.4],
      [11.4, 12],
    ])
      walls(out, 'sandstone', rect(a, b, -36.8, -33.6), plinth, top - 0.2, stone);
    for (const y of [5.7, 10.9]) {
      const g = rect(-27.98, 11.98, -36.82, -33.62);
      walls(out, 'sandstone', g, y, y + 0.35, stone);
      deck(out, 'sandstone', g, y + 0.35, C.arcadeLight);
      quad4(
        out,
        'plaster',
        [g[3][0], y, g[3][1]],
        [g[2][0], y, g[2][1]],
        [g[1][0], y, g[1][1]],
        [g[0][0], y, g[0][1]],
        C.cream,
      );
    }
  }
  // Seven bays: the middle one is narrow
  const F = facade([-8, -33.6], [1, 0]);
  const widths = [5.4, 5.4, 5.4, 3.7, 5.4, 5.4, 5.4];
  let u = -18.05;
  const lower = [];
  const upper = [];
  for (const w of widths) {
    const m = u + w / 2;
    lower.push(
      gap(m, plinth + 0.01, w - 1, 4.2, 'round', detail === 3 ? 12 : detail === 2 ? 7 : 4),
    );
    upper.push(
      gap(m, 6.35, w - 1, w < 5 ? 3.2 : 3.6, 'round', detail === 3 ? 12 : detail === 2 ? 7 : 4),
    );
    u += w;
  }
  if (detail === 1) for (const g of [...lower, ...upper]) sheet(out, 'dark', F, 0.05, g, C.dark);
  if (detail > 1) {
    slab(
      out,
      'sandstone',
      F,
      -0.6,
      0,
      box4(-20, 20, plinth, top - 0.25),
      C.arcade,
      [...lower, ...upper],
      {
        back: true,
      },
    );
    u = -18.05;
    for (const [i, w] of widths.entries()) {
      const m = u + w / 2;
      fbox(out, 'timber', F, m - w / 2 + 0.5, m + w / 2 - 0.5, 6.36, 7.15, -0.35, -0.2, C.doorDark);
      if (i % 3 === 0)
        jharokha(out, F, m, 2, 5.4, 9.1, 0.9, [1, 1.4, 1], Math.min(detail, 2), C.frame);
      u += w;
    }
    for (let i = 0; i < 7; i++)
      sheet(
        out,
        'timber',
        facade([-8, -36.8], [1, 0]),
        0.04,
        box4(-17 + i * 5.2, -15.6 + i * 5.2, plinth, 3.4),
        C.doorDark,
      );
    for (let k = 0; k < 3; k++)
      fbox(
        out,
        'basalt',
        F,
        -12,
        12,
        FOOT,
        plinth - 0.28 * (k + 1) + 0.05,
        0,
        0.42 * (k + 1),
        C.basaltLight,
      );
  }
  sweep(
    out,
    'trim',
    west,
    detail === 0
      ? [
          [0, top],
          [0, 12.6],
          [-0.3, 12.6],
          [-0.3, top - 0.2],
        ]
      : [
          [0, top - 0.25],
          [0.35, top],
          [0.35, top + 0.2],
          [0.05, top + 0.25],
          [0.05, 12.7],
          [-0.25, 12.7],
          [-0.25, top - 0.2],
        ],
    C.coping,
  );
  deck(out, 'roof', offset(west, -0.25), top - 0.2, C.roof);
  if (detail > 1)
    sweep(
      out,
      'sandstone',
      west,
      [
        [0, 5.6],
        [0.25, 5.75],
        [0.25, 5.95],
        [0, 6.05],
      ],
      C.arcadeLight,
    );
  // Outer walls: evenly spaced windows
  if (detail > 0) {
    const W = facade([-8, -49.6], [-1, 0]);
    const N = wallFace([12, -33.6], [12, -49.6]);
    for (const y of [3, 6.9]) {
      for (let i = 0; i < 7; i++) creamWindow(out, W, -16.2 + i * 5.4, y, 1.3, 2.1, detail);
      for (const u of [5.2, 10.6]) creamWindow(out, N, u, y, 1.3, 2.1, detail);
    }
  }
  // Plain ranges on the south side; no open photograph shows their court walls
  for (const ring of [south, link]) {
    walls(out, 'plaster', ring, FOOT, 9.4, detail === 0 ? C.farWing : C.cream);
    if (detail === 0) {
      walls(out, 'trim', ring, 9.4, 9.8, C.coping);
      deck(out, 'roof', ring, 9.8, C.roof);
      continue;
    }
    sweep(
      out,
      'trim',
      ring,
      [
        [0, 9.4],
        [0.3, 9.5],
        [0.3, 9.8],
        [-0.3, 9.8],
        [-0.3, 9],
      ],
      C.coping,
    );
    deck(out, 'roof', offset(ring, -0.3), 9, C.roof);
  }
  if (detail > 0) {
    const G = wallFace([-28.02, -11], [-28.02, -33.4]);
    for (let i = 0; i < 5; i++)
      for (const y of [1, 5.6]) creamWindow(out, G, 2.6 + i * 4.3, y, 1.4, 2.4, detail);
  }
}

function build(out, detail) {
  block(out, detail);
  wing(
    out,
    -1,
    38,
    [39.2, -2.6, 3.1],
    [
      [17.2, 0.9],
      [20.3, 1.2],
      [23.5, 1.2],
      [28.8, 1.2],
      [31.8, 1.2],
      [34.9, 1.2],
    ],
    detail,
  );
  wing(
    out,
    1,
    24.6,
    [25.4, -2.6, 2.8],
    [
      [17.3, 1.1],
      [20.2, 1.1],
    ],
    detail,
  );
  court(raised(out, COURT), detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
