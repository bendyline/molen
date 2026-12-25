/**
 * Rialto Bridge: one flat segmental arch of Istrian stone with solid spandrels, three stairs, two
 * rows of twelve shops under lead vaults and two open pavilions on the platform at the crown.
 *
 * Local frame: `s` runs along the mapped axis from the San Polo end, `d` across it (positive to the
 * southwest), both in metres. The mapped axis, both end points and the widths of the shop rows and
 * pavilions are OpenStreetMap's; span and rise of the arch are published; heights above the stairs
 * are scaled from open photographs (reference-rights/open-review.md).
 */
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.12 },
  shutter: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const C = Object.fromEntries(
  Object.entries({
    stone: 'd9d4c8',
    trim: 'e2ddd1',
    shade: 'c3bdaf',
    soffit: 'b4aea0',
    tide: '77766a',
    step: 'aaa59a',
    nosing: 'cfcabd',
    lead: 'a8acae',
    seam: 'bdc0c0',
    shutter: '3b4140',
    door: '2d3231',
    plaster: 'd3cbb8',
  }).map(([name, hex]) => [name, rgb(hex)]),
);

const [deck] = site.decks;
const [start, end] = deck.path;
const L = Math.hypot(end[0] - start[0], end[1] - start[1]);
const [ax, az] = start.map((v, i) => (end[i] - v) / L);
/** Local (s, y, d) to model space; the frame is right-handed. */
const world = ([s, y, d]) => [start[0] + ax * s - az * d, y, start[1] + az * s + ax * d];

const { arch, platform, halfWidth: W } = deck;
const [[, footA], [, TOP], [, footB]] = deck.grade;
const [flatA, flatB] = platform;
const MID = L / 2;
/** Height of the stairs: straight flights and the level platform between them. */
const Y = (s) =>
  s <= flatA
    ? footA + ((TOP - footA) * s) / flatA
    : s >= flatB
      ? footB + ((TOP - footB) * (L - s)) / (L - flatB)
      : TOP;
const BREAKS = [0, flatA, flatB, L];
/** The arch is a circle through its crown and the span measured on the water line. */
const { crown, foot: springing } = arch;
const radius = (arch.span ** 2 / 4 + (crown - arch.waterline) ** 2) / (2 * (crown - arch.waterline));
const heart = crown - radius;
const reach = Math.sqrt(radius ** 2 - (springing - heart) ** 2);
const [archA, archB] = [MID - reach, MID + reach];
const intrados = (s) => heart + Math.sqrt(radius ** 2 - (s - MID) ** 2);
const FLOOR = deck.floor;
const TIDE = 2.6;

// ---- faces and solids in the local frame ----
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
function emit(out, slot, points, color) {
  const p = points
    .filter((v, i) => Math.hypot(...sub(v, points[(i + 1) % points.length])) > 1e-6)
    .map(world);
  if (p.length === 4) quad4(out, slot, ...p, color);
  else for (let i = 1; i + 1 < p.length; i++) tri(out, slot, p[0], p[i], p[i + 1], color);
}
/** A convex flat face turned toward `out3` (a local direction). */
function face(out, slot, points, out3, color) {
  let normal = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) {
    const n = cross(sub(points[i], points[0]), sub(points[i + 1], points[0]));
    normal = normal.map((v, k) => v + n[k]);
  }
  emit(out, slot, dot(normal, out3) < 0 ? [...points].reverse() : points, color);
}
/** A closed solid through equal convex rings; its faces look outward whatever the ring order. */
function solid(out, slot, rings, color, { caps = [true, true], skip = [] } = {}) {
  const n = rings[0].length,
    faces = [];
  for (let k = 1; k < rings.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      faces.push([rings[k - 1][i], rings[k - 1][j], rings[k][j], rings[k][i]]);
    }
  const middle = [0, 1, 2].map(
    (axis) => rings.flat().reduce((sum, p) => sum + p[axis], 0) / (n * rings.length),
  );
  const flux = faces.reduce(
    (sum, f) => sum + dot(cross(sub(f[2], f[0]), sub(f[3], f[1])), sub(f[0], middle)),
    0,
  );
  const turn = flux < 0;
  for (const [i, f] of faces.entries()) {
    if (skip.includes(i % n)) continue;
    emit(out, slot, turn ? [...f].reverse() : f, color);
  }
  for (const [end, ring] of [rings[0], rings.at(-1)].entries()) {
    if (!caps[end]) continue;
    const next = end === 0 ? rings[1] : rings.at(-2);
    face(out, slot, ring, sub(ring[0], next[0]), color);
  }
}
/** Rectangular block; the heights may be functions of s. */
function block(out, slot, [s0, s1], [y0, y1], [d0, d1], color, options) {
  const at = (v, s) => (typeof v === 'function' ? v(s) : v);
  solid(
    out,
    slot,
    [s0, s1].map((s) => [
      [s, at(y0, s), d0],
      [s, at(y0, s), d1],
      [s, at(y1, s), d1],
      [s, at(y1, s), d0],
    ]),
    color,
    options,
  );
}
/** A band that follows the stairs over their breaks, at `low`..`high` over them. */
function band(out, slot, stations, [low, high], [d0, d1], color, options) {
  solid(
    out,
    slot,
    stations.map((s) => [
      [s, Y(s) + low, d0],
      [s, Y(s) + low, d1],
      [s, Y(s) + high, d1],
      [s, Y(s) + high, d0],
    ]),
    color,
    options,
  );
}

// ---- the bridge body ----
function body(out, detail) {
  const n = [8, 16, 28, 40][detail];
  const angle = Math.asin(reach / radius);
  const curve = Array.from({ length: n + 1 }, (_, i) =>
    i === 0 ? archA : i === n ? archB : MID + radius * Math.sin(angle * ((2 * i) / n - 1)),
  );
  const stations = [...new Set([0, 1.2, ...curve, flatA, flatB, L - 1.2, L])].sort((a, b) => a - b);
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]];
    const open = a >= archA - 1e-9 && b <= archB + 1e-9;
    const [la, lb] = open ? [intrados(a), intrados(b)] : [FLOOR, FLOOR];
    for (const side of [-1, 1]) {
      const wall = (y0, y1, y2, y3, color) =>
        face(
          out,
          'stone',
          [
            [a, y0, side * W],
            [b, y1, side * W],
            [b, y2, side * W],
            [a, y3, side * W],
          ],
          [0, 0, side],
          color,
        );
      const ta = Y(a) - 0.2,
        tb = Y(b) - 0.2;
      if (Math.min(la, lb) < TIDE - 0.05 && Math.min(ta, tb) > TIDE) {
        if (la < TIDE || lb < TIDE) wall(la, lb, Math.max(TIDE, lb), Math.max(TIDE, la), C.tide);
        wall(Math.max(TIDE, la), Math.max(TIDE, lb), tb, ta, C.stone);
      } else wall(la, lb, tb, ta, C.stone);
    }
    if (open)
      face(
        out,
        'stone',
        [
          [a, la, -W],
          [b, lb, -W],
          [b, lb, W],
          [a, la, W],
        ],
        [0, -1, 0],
        (la + lb) / 2 < TIDE ? C.tide : C.soffit,
      );
  }
  for (const [s, look, high] of [
    [archA, 1, springing],
    [archB, -1, springing],
    [0, -1, footA],
    [L, 1, footB],
  ])
    face(
      out,
      'stone',
      [
        [s, FLOOR, -W],
        [s, FLOOR, W],
        [s, high, W],
        [s, high, -W],
      ],
      [look, 0, 0],
      high < TIDE ? C.tide : C.stone,
    );
  for (const [a, b] of [
    [0, archA],
    [archB, L],
  ])
    face(
      out,
      'stone',
      [
        [a, FLOOR, -W],
        [b, FLOOR, -W],
        [b, FLOOR, W],
        [a, FLOOR, W],
      ],
      [0, -1, 0],
      C.tide,
    );
  stairs(out, detail);
  for (const side of [-1, 1]) {
    archRing(out, detail, side, angle, n);
    parapet(out, detail, side);
  }
}

function stairs(out, detail) {
  const e = W - 0.25;
  const flat = (a, b, ya, yb, color, look = [0, 1, 0]) =>
    face(
      out,
      'paving',
      [
        [a, ya, -e],
        [b, yb, -e],
        [b, yb, e],
        [a, ya, e],
      ],
      look,
      color,
    );
  if (detail < 2) {
    for (let i = 1; i < BREAKS.length; i++)
      flat(BREAKS[i - 1], BREAKS[i], Y(BREAKS[i - 1]), Y(BREAKS[i]), C.step);
    return;
  }
  const steps = deck.steps;
  for (const [from, to, foot] of [
    [0, flatA, footA],
    [L, flatB, footB],
  ])
    for (let i = 0; i < steps; i++) {
      const a = from + ((to - from) * i) / steps,
        b = from + ((to - from) * (i + 1)) / steps,
        low = foot + ((TOP - foot) * i) / steps,
        high = foot + ((TOP - foot) * (i + 1)) / steps;
      flat(a, a, low, high, C.nosing, [from - to, 0, 0]);
      if (i + 1 < steps) flat(a, b, high, high, C.step);
      else flat(a, b, TOP, TOP, C.step);
    }
  flat(flatA, flatB, TOP, TOP, C.step);
}

/** Moulded archivolt on the face: a flat band, a raised band and an outer bead. */
function archRing(out, detail, side, angle, n) {
  const courses =
    detail < 2
      ? [[-0.03, 0.66, 0.16]]
      : [
          [-0.03, 0.26, 0.09],
          [0.26, 0.53, 0.15],
          [0.53, 0.66, 0.22],
        ];
  for (const [r0, r1, project] of courses) {
    const rings = Array.from({ length: n + 1 }, (_, i) => {
      const a = angle * ((2 * i) / n - 1);
      const p = (r, d) => [MID + r * Math.sin(a), heart + r * Math.cos(a), side * d];
      return [
        p(radius + r0, W - 0.02),
        p(radius + r0, W + project),
        p(radius + r1, W + project),
        p(radius + r1, W - 0.02),
      ];
    });
    solid(out, 'stone', rings, C.trim, { skip: [3] });
  }
}

function parapet(out, detail, side) {
  const across = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
  band(out, 'stone', BREAKS, [-0.38, 0.2], across(W - 0.35, W + 0.36), C.trim);
  if (detail < 2) {
    band(out, 'stone', BREAKS, [0.2, 0.98], across(W + 0.0, W + 0.16), C.shade);
    band(out, 'stone', BREAKS, [0.98, 1.16], across(W - 0.1, W + 0.28), C.trim);
    if (detail) band(out, 'stone', BREAKS, [-0.84, -0.72], across(W - 0.03, W + 0.1), C.trim);
    return;
  }
  band(out, 'stone', BREAKS, [-0.84, -0.72], across(W - 0.03, W + 0.1), C.trim);
  band(out, 'stone', BREAKS, [0.98, 1.16], across(W - 0.1, W + 0.28), C.trim);
  // Brackets under the cornice.
  const brackets = 66;
  for (let i = 0; i < brackets; i++) {
    const s = ((i + 0.5) * L) / brackets;
    if (Y(s) - 0.7 < TIDE) continue;
    block(
      out,
      'stone',
      [s - 0.15, s + 0.15],
      [(v) => Y(v) - 0.7, (v) => Y(v) - 0.36],
      across(W - 0.02, W + 0.27),
      C.trim,
      { skip: [2] },
    );
  }
  // Posts, with six bulbous balusters between each pair.
  const bays = 17,
    d = side * (W + 0.09);
  for (let i = 0; i <= bays; i++) {
    const s = Math.min(L - 0.2, Math.max(0.2, (i * L) / bays));
    block(
      out,
      'stone',
      [s - 0.19, s + 0.19],
      [(v) => Y(v) + 0.1, (v) => Y(v) + 1.2],
      across(W - 0.12, W + 0.3),
      C.stone,
    );
    if (i === bays) continue;
    for (let j = 1; j <= 6; j++) {
      const at = ((i + (j + 0.12) / 7.24) * L) / bays;
      const profile =
        detail === 2
          ? [
              [0.18, 0.08],
              [0.46, 0.135],
              [1, 0.06],
            ]
          : [
              [0.18, 0.1],
              [0.27, 0.07],
              [0.46, 0.14],
              [0.76, 0.055],
              [1, 0.1],
            ];
      const sides = detail === 2 ? 4 : 6;
      solid(
        out,
        'stone',
        profile.map(([h, r]) =>
          Array.from({ length: sides }, (_, k) => {
            const a = ((k + 0.5) * 2 * Math.PI) / sides;
            return [at + r * Math.cos(a), Y(at) + h, d + r * Math.sin(a)];
          }),
        ),
        C.trim,
        { caps: [false, false] },
      );
    }
  }
}

// ---- the spandrel reliefs ----
/** Low relief on a spandrel: rings of [height, half width, depth, shift along s]. */
function relief(out, side, s, y, rings) {
  solid(
    out,
    'stone',
    rings.map(([h, half, depth, shift = 0]) =>
      [
        [-1, 0],
        [-0.6, 1],
        [0.6, 1],
        [1, 0],
      ].map(([u, v]) => [s + 0.93 * (shift + u * half), y + 0.93 * h, side * (W - 0.02 + v * depth)]),
    ),
    C.trim,
    { skip: [3] },
  );
}
function reliefs(out, detail) {
  if (detail < 1) return;
  for (const side of [-1, 1])
    for (const end of [0, 1]) {
      const at = (v) => (end ? L - v : v),
        inward = end ? -1 : 1;
      // Saints Theodore and Mark on the north face, the Annunciation on the south face.
      const seated = side < 0 || end === 1;
      const s = at(10.6),
        y = Y(s) - 2.6;
      relief(
        out,
        side,
        s,
        y,
        seated
          ? [
              [0, 0.52, 0.2],
              [0.62, 0.5, 0.3, 0.06 * inward],
              [0.95, 0.34, 0.24, -0.04 * inward],
              [1.38, 0.29, 0.2, -0.05 * inward],
              [1.46, 0.09, 0.14, -0.05 * inward],
            ]
          : [
              [0, 0.3, 0.16, -0.42 * inward],
              [0.6, 0.34, 0.26, -0.12 * inward],
              [1.05, 0.27, 0.22, 0.06 * inward],
              [1.38, 0.25, 0.2, 0.14 * inward],
              [1.46, 0.09, 0.14, 0.16 * inward],
            ],
      );
      const headShift = (seated ? -0.05 : 0.18) * inward;
      relief(out, side, s, y, [
        [1.44, 0.09, 0.15, headShift],
        [1.58, 0.16, 0.22, headShift],
        [1.72, 0.13, 0.18, headShift],
        [1.8, 0.04, 0.12, headShift],
      ]);
      if (!seated)
        relief(out, side, s, y, [
          [0.85, 0.1, 0.12, -0.2 * inward],
          [1.3, 0.3, 0.16, -0.52 * inward],
          [1.75, 0.16, 0.1, -0.72 * inward],
        ]);
      // Inscription tablet of 1591 beside each figure.
      const t = at(7.9),
        low = Y(t) - 2.1;
      const span = [t - 0.95, t + 0.95];
      const across = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
      block(out, 'stone', span, [low, low + 1.12], across(W - 0.02, W + 0.1), C.trim);
      if (detail >= 2)
        block(
          out,
          'stone',
          [t - 0.8, t + 0.8],
          [low + 0.14, low + 0.98],
          across(W + 0.05, W + 0.14),
          C.shade,
        );
    }
  // Keystone: the dove of the Annunciation on the south face, a head on the north face.
  if (detail >= 2)
    for (const side of [-1, 1])
      relief(out, side, MID, crown - 0.08, [
        [0, 0.2, 0.26],
        [0.45, 0.32, 0.42],
        [0.86, 0.2, 0.36],
      ]);
}

// ---- the shops ----
const SHOP = { wall: 5.05, cornice: 5.42, vault: 1.02, bays: 6, near: 3.15, far: 8.15 };
function shops(out, detail) {
  const arcSteps = [3, 5, 8, 12][detail],
    vaultSteps = [4, 5, 8, 12][detail];
  for (const side of [-1, 1])
    for (const bank of [0, 1]) {
      const at = (v) => (bank ? L - v : v);
      const [s0, s1] = [at(1.4), bank ? flatB : flatA];
      const span = [s0, s1];
      const across = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
      const { near, far } = SHOP;
      band(out, 'stone', span, [-0.4, SHOP.wall + 0.05], across(near, far), C.stone, {
        caps: [true, false],
      });
      band(
        out,
        'stone',
        [at(1.22), s1],
        [SHOP.wall, SHOP.cornice],
        across(near - 0.2, far + 0.2),
        C.trim,
        { caps: [true, false] },
      );
      vault(out, detail, side, at, s1, vaultSteps);
      if (detail === 3) {
        const count = 40;
        for (const d of [near, far])
          for (let i = 0; i < count; i++) {
            const s = s0 + ((s1 - s0) * (i + 0.5)) / count;
            const o = d === far ? [far - 0.02, far + 0.13] : [near - 0.13, near + 0.02];
            block(
              out,
              'stone',
              [s - 0.11, s + 0.11],
              [(v) => Y(v) + SHOP.wall - 0.17, (v) => Y(v) + SHOP.wall + 0.02],
              across(...o),
              C.trim,
              { skip: [2] },
            );
          }
      }
      for (const [plane, look] of [
        [far, 1],
        [near, -1],
      ])
        for (let i = 0; i < SHOP.bays; i++)
          bay(
            out,
            detail,
            s0 + ((s1 - s0) * (i + 0.5)) / SHOP.bays,
            side * plane,
            side * look,
            arcSteps,
          );
      // The low end: a blind arch in the end wall.
      endArch(out, detail, side, at(1.4), bank ? 1 : -1, arcSteps);
    }
}

/** Lead vault over a row, following the slope, with a rounded low end. */
function vault(out, detail, side, at, s1, steps) {
  const low = SHOP.near - 0.12,
    high = SHOP.far + 0.12;
  const half = (high - low) / 2,
    middle = (high + low) / 2;
  const ring = (s, rise, lift = 0) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const u = 1 - (2 * i) / steps;
      return [
        s,
        Y(s) + SHOP.cornice - 0.03 + (rise + lift) * Math.max(0, Math.cos((u * Math.PI) / 2)) ** 0.8,
        side * (middle + u * (half + lift)),
      ];
    });
  const stations = [
    [at(1.28), 0.04],
    [at(1.75), SHOP.vault * 0.66],
    [at(2.5), SHOP.vault],
    [s1, SHOP.vault],
  ];
  solid(
    out,
    'lead',
    stations.map(([s, rise]) => ring(s, rise)),
    C.lead,
    { caps: [true, false], skip: [steps] },
  );
  if (detail < 3) return;
  const rolls = 11;
  for (let k = 1; k < rolls; k++) {
    const s = at(2.5) + ((s1 - at(2.5)) * k) / rolls;
    solid(
      out,
      'lead',
      [s - 0.05, s + 0.05].map((v) => ring(v, SHOP.vault, 0.045)),
      C.seam,
      { skip: [steps] },
    );
  }
}

/** One arched shop front: boarded front, white lintel, shuttered lunette and archivolt. */
function bay(out, detail, center, d, look, steps) {
  const half = 1.17,
    front = 1.36,
    floor = Y(center),
    impost = floor + 3.14,
    lintel = 0.3;
  const at = (s, y, o) => [s, y, d + look * o];
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i * Math.PI) / steps;
    return [center + half * Math.cos(a), impost + half * Math.sin(a)];
  });
  const foot = (s) => [s, Y(s) + 0.04];
  if (detail === 0) {
    face(
      out,
      'shutter',
      [foot(center - half), foot(center + half), ...arc].map((p) => at(...p, 0.05)),
      [0, 0, look],
      C.shutter,
    );
    return;
  }
  face(
    out,
    'shutter',
    [
      foot(center - front),
      foot(center + front),
      [center + front, impost - lintel],
      [center - front, impost - lintel],
    ].map((p) => at(...p, 0.04)),
    [0, 0, look],
    C.door,
  );
  face(
    out,
    'shutter',
    arc.map((p) => at(...p, 0.04)),
    [0, 0, look],
    C.shutter,
  );
  if (detail === 1) {
    face(
      out,
      'stone',
      [
        [center - front, impost - lintel],
        [center + front, impost - lintel],
        [center + front, impost],
        [center - front, impost],
      ].map((p) => at(...p, 0.05)),
      [0, 0, look],
      C.trim,
    );
    return;
  }
  const span = (o0, o1) => [d + look * o0, d + look * o1].sort((a, b) => a - b);
  block(
    out,
    'stone',
    [center - front - 0.04, center + front + 0.04],
    [impost - lintel, impost],
    span(-0.02, 0.1),
    C.trim,
    { caps: [true, true] },
  );
  const outer = half + 0.34;
  solid(
    out,
    'stone',
    arc.map(([s, y]) => {
      const [u, v] = [(s - center) / half, (y - impost) / half];
      const p = (r, o) => at(center + u * r, impost + v * r, o);
      return [p(half, -0.02), p(half, 0.08), p(outer, 0.08), p(outer, -0.02)];
    }),
    C.trim,
    { skip: [3] },
  );
  if (detail === 3)
    for (const sign of [-1, 1])
      for (let j = 0; j < 7; j++) {
        // Rusticated courses of the pier beside the opening.
        const s0 = center + sign * (front + 0.02),
          s1 = center + sign * 1.62,
          y0 = impost - lintel - 0.4 * (j + 1);
        if (y0 < Math.max(Y(s0), Y(s1)) + 0.05) break;
        block(
          out,
          'stone',
          [Math.min(s0, s1), Math.max(s0, s1)],
          [y0 + 0.05, y0 + 0.4],
          span(-0.02, 0.05),
          C.trim,
        );
      }
  if (detail === 3)
    // Shutter leaves of the lunette.
    for (const u of [-0.5, 0, 0.5])
      block(
        out,
        'shutter',
        [center + u * half - 0.03, center + u * half + 0.03],
        [impost, impost + half * Math.sqrt(1 - u * u) - 0.04],
        span(0.02, 0.075),
        C.door,
      );
}

/** Blind arched front in the low end wall of a row. */
function endArch(out, detail, side, s, look, steps) {
  if (!detail) return;
  const d = side * ((SHOP.near + SHOP.far) / 2),
    half = 1.45,
    impost = Y(s) + 2.75;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i * Math.PI) / steps;
    return [d + half * Math.cos(a), impost + half * Math.sin(a)];
  });
  face(
    out,
    'shutter',
    [[d - half, Y(s) + 0.04], [d + half, Y(s) + 0.04], ...arc].map(([v, y]) => [
      s + look * 0.04,
      y,
      v,
    ]),
    [look, 0, 0],
    C.door,
  );
  if (detail < 2) return;
  const outline = [[d + half, Y(s)], ...arc, [d - half, Y(s)]];
  solid(
    out,
    'stone',
    outline.map(([v, y], i) => {
      const dir =
        i === 0 ? [1, 0] : i === outline.length - 1 ? [-1, 0] : [(v - d) / half, (y - impost) / half];
      const p = (r, o) => [s + look * o, y + dir[1] * r, v + dir[0] * r];
      return [p(0, -0.02), p(0, 0.08), p(0.34, 0.08), p(0.34, -0.02)];
    }),
    C.trim,
    { skip: [3] },
  );
}

// ---- the two pavilions ----
const PAV = { near: 2.45, far: 8.7, half: 2.15, impost: 5.1, wall: 6.8, eaves: 7.35, apex: 8.75 };
/** Underside of the pavilion roof: the wall and the archivolt rise into the pediment. */
const gableAt = (s) =>
  TOP + PAV.apex - 0.1 - ((PAV.apex - PAV.eaves) * Math.abs(s - MID)) / (flatB - MID + 0.42);
function pavilion(out, detail, side) {
  const steps = [4, 6, 10, 16][detail];
  const across = side > 0 ? [PAV.near, PAV.far] : [-PAV.far, -PAV.near];
  const [d0, d1] = across;
  const impost = TOP + PAV.impost,
    top = TOP + PAV.wall,
    foot = TOP - 0.3;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / steps;
    return [MID + PAV.half * Math.cos(a), impost + PAV.half * Math.sin(a)];
  });
  for (const [d, look] of [
    [d0, -1],
    [d1, 1],
  ]) {
    const wall = (points) =>
      face(
        out,
        'stone',
        points.map(([s, y]) => [s, y, d]),
        [0, 0, look],
        C.stone,
      );
    for (const [a, b] of [
      [flatA, MID - PAV.half],
      [MID + PAV.half, flatB],
    ])
      wall([
        [a, foot],
        [b, foot],
        [b, gableAt(b)],
        [a, gableAt(a)],
      ]);
    for (let i = 1; i < arc.length; i++) {
      const [a, b] = [arc[i - 1], arc[i]];
      wall([a, b, [b[0], gableAt(b[0])], [a[0], gableAt(a[0])]]);
    }
    if (detail) archTrim(out, detail, arc, impost, d, look);
  }
  // The passage: jambs and barrel vault, plastered.
  for (const sign of [-1, 1])
    face(
      out,
      'stone',
      [
        [MID + sign * PAV.half, foot, d0],
        [MID + sign * PAV.half, foot, d1],
        [MID + sign * PAV.half, impost, d1],
        [MID + sign * PAV.half, impost, d0],
      ],
      [-sign, 0, 0],
      C.stone,
    );
  for (let i = 1; i < arc.length; i++) {
    const [a, b] = [arc[i - 1], arc[i]];
    face(
      out,
      'stone',
      [
        [...a, d0],
        [...a, d1],
        [...b, d1],
        [...b, d0],
      ],
      [MID - (a[0] + b[0]) / 2, impost - (a[1] + b[1]) / 2, 0],
      C.plaster,
    );
  }
  for (const [s, look] of [
    [flatA, -1],
    [flatB, 1],
  ])
    face(
      out,
      'stone',
      [
        [s, foot, d0],
        [s, foot, d1],
        [s, gableAt(s), d1],
        [s, gableAt(s), d0],
      ],
      [look, 0, 0],
      C.stone,
    );
  // Entablature over the piers and along the sides; the open pediment and a low lead roof.
  for (const [a, b] of [
    [flatA - 0.28, MID - PAV.half],
    [MID + PAV.half, flatB + 0.28],
  ])
    block(out, 'stone', [a, b], [top, TOP + PAV.eaves], [d0 - 0.28, d1 + 0.28], C.trim);
  for (const sign of [-1, 1]) {
    const eave = MID + sign * (flatB - MID + 0.42);
    const slab = (d) => [
      [eave, TOP + PAV.eaves - 0.08, d],
      [MID, TOP + PAV.apex - 0.12, d],
      [MID, TOP + PAV.apex + 0.1, d],
      [eave, TOP + PAV.eaves + 0.14, d],
    ];
    solid(out, 'lead', [slab(d0 - 0.36), slab(d1 + 0.36)], C.lead);
    if (detail >= 2)
      for (const [a, b] of [
        [d0 - 0.4, d0 - 0.08],
        [d1 + 0.08, d1 + 0.4],
      ]) {
        const raking = (d) => [
          [eave - sign * 0.02, TOP + PAV.eaves - 0.16, d],
          [MID, TOP + PAV.apex - 0.2, d],
          [MID, TOP + PAV.apex + 0.04, d],
          [eave - sign * 0.02, TOP + PAV.eaves + 0.08, d],
        ];
        solid(out, 'stone', [raking(a), raking(b)], C.trim);
      }
  }
}
function archTrim(out, detail, arc, impost, d, look) {
  const span = (o0, o1) => [d + look * o0, d + look * o1].sort((a, b) => a - b);
  solid(
    out,
    'stone',
    arc.map(([s, y]) => {
      const [u, v] = [(s - MID) / PAV.half, (y - impost) / PAV.half];
      const p = (r, o) => [MID + u * r, impost + v * r, d + look * o];
      return [
        p(PAV.half, -0.02),
        p(PAV.half, 0.08),
        p(PAV.half + 0.45, 0.08),
        p(PAV.half + 0.45, -0.02),
      ];
    }),
    C.trim,
    { skip: [3] },
  );
  if (detail < 2) return;
  const crownY = impost + PAV.half;
  block(
    out,
    'stone',
    [MID - 0.24, MID + 0.24],
    [crownY - 0.18, TOP + PAV.apex - 0.16],
    span(-0.02, 0.24),
    C.trim,
  );
  for (const sign of [-1, 1]) {
    const inner = MID + sign * PAV.half,
      outer = sign < 0 ? flatA : flatB;
    const piers = [Math.min(inner, outer), Math.max(inner, outer)];
    // Impost, capital and base of the pier, and its rusticated courses.
    for (const [low, high, project] of [
      [PAV.impost - 0.3, PAV.impost, 0.12],
      [PAV.wall - 0.28, PAV.wall + 0.02, 0.14],
      [0, 0.45, 0.1],
    ])
      block(
        out,
        'stone',
        [piers[0] - 0.02, piers[1] + 0.02],
        [TOP + low, TOP + high],
        span(-0.02, project),
        C.trim,
      );
    const courses = 9;
    for (let j = 0; j < courses; j++) {
      const y = TOP + 0.5 + ((PAV.impost - 0.85) * j) / courses;
      block(
        out,
        'stone',
        [piers[0] + 0.03, piers[1] - 0.03],
        [y + 0.05, y + (PAV.impost - 0.85) / courses],
        span(-0.02, 0.05),
        C.trim,
      );
    }
  }
}

function build(out, detail) {
  body(out, detail);
  reliefs(out, detail);
  shops(out, detail);
  for (const side of [-1, 1]) pavilion(out, detail, side);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
