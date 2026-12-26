/**
 * Shrine of Remembrance: a square granite temple with two eight-column Doric porches and a
 * stepped pyramid, on a round-cornered terrace with wide steps on all four sides.
 * Local +Z runs down the northern axis toward the city; y = 0 is 27.4 m above sea level, the
 * flat top of the grass mound.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  ashlar: { graph: 'stone_ashlar', slot: 'wall', metallic: 0, roughness: 0.9 },
  granite: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.88 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.05, roughness: 0.7 },
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  carved: { localRef: 'palette:#ffffff', slot: 'trim', metallic: 0, roughness: 0.85 },
  door: { localRef: 'palette:#ffffff', slot: 'door', metallic: 0.05, roughness: 0.5 },
};

const stone = rgb('cdc6b4'),
  pale = rgb('d8d2c2'),
  shade = rgb('b7b0a0'),
  base = rgb('c0b9a8'),
  tread = rgb('d2cdc0'),
  floor = rgb('a8a599'),
  bed = rgb('8d8372'),
  flat = rgb('9b9a8e'),
  slate = ['6d6b67', '62605d'].map(rgb),
  slab = rgb('bdb8a8'),
  bronze = rgb('3b3a33'),
  black = rgb('232321'),
  dark = rgb('6d6656');

/** Heights above the mound, from the city point cloud 2018 and building footprints 2023. */
const TERRACE = 3.2,
  COURT = 3.7,
  PORCH = 5.6,
  BEAM = 11.5,
  EAVES = 13.75,
  RIDGE = 16.75,
  CORNICE = 14.2,
  BODY = 17.5,
  ATTIC = 21.7,
  DRUM = 24.9,
  CROWN = 33.1,
  TOP = 35.4,
  DEEP = -1.4;

const area = (r) =>
  r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0);
/** Vertical prism over an outline [x, z], closed on top and, on request, below. */
function prism(out, slot, ring, y0, y1, side, { top = side, topSlot = slot, bottom = false } = {}) {
  const r = area(ring) < 0 ? ring : [...ring].reverse();
  r.forEach(([x, z], i) => {
    const [a, b] = r[(i + 1) % r.length];
    quad4(out, slot, [x, y0, z], [a, y0, b], [a, y1, b], [x, y1, z], side);
  });
  const t = earcut(r.flat());
  for (let i = 0; i < t.length; i += 3) {
    let [a, b, c] = [r[t[i]], r[t[i + 1]], r[t[i + 2]]];
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b];
    if (top) tri(out, topSlot, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], top);
    if (bottom) tri(out, slot, [a[0], y0, a[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], side);
  }
}
/** The four quarter turns about the middle: q(k)(x, z). */
const turn = (k) => (x, z) =>
  [
    [x, z],
    [z, -x],
    [-x, -z],
    [-z, x],
  ][k];
const rect = (q, x0, x1, z0, z1) => [q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)];
const square = (h) => rect(turn(0), -h, h, -h, h);
const slabBox = (out, slot, q, x0, x1, z0, z1, y0, y1, side, options) =>
  prism(out, slot, rect(q, x0, x1, z0, z1), y0, y1, side, options);
/** Low wall between two square outlines. */
function parapet(out, slot, half, thick, y0, y1, color) {
  for (let k = 0; k < 4; k++) {
    const q = turn(k);
    prism(
      out,
      slot,
      [q(-half, half), q(half, half), q(half - thick, half - thick), q(thick - half, half - thick)],
      y0,
      y1,
      color,
    );
  }
}

/** Round body from a profile of [radius, height]; `flutes` hollows every second side. */
function lathe(out, slot, [cx, cz], profile, sides, color, flutes = 1, ends = true) {
  const ring = ([r, y]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i / sides) * 2 * Math.PI,
        s = i % 2 ? r * flutes : r;
      return [cx + s * Math.sin(t), y, cz + s * Math.cos(t)];
    });
  const rings = profile.map(ring);
  for (let p = 0; p + 1 < rings.length; p++)
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      quad4(out, slot, rings[p][i], rings[p][j], rings[p + 1][j], rings[p + 1][i], color);
    }
  if (!ends) return;
  const [low, high] = [profile[0], profile.at(-1)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    if (high[0] > 0.02) tri(out, slot, rings.at(-1)[i], rings.at(-1)[j], [cx, high[1], cz], color);
    tri(out, slot, rings[0][j], rings[0][i], [cx, low[1], cz], color);
  }
}

/** Steps along +z of a quarter turn: from the upper edge z0 down to z1. */
function steps(out, q, half, z0, z1, y0, y1, count) {
  if (count < 2) {
    const p = (x, y, z) => {
      const [a, b] = q(x, z);
      return [a, y, b];
    };
    quad4(
      out,
      'paving',
      p(-half, y0, z1),
      p(half, y0, z1),
      p(half, y1, z0),
      p(-half, y1, z0),
      tread,
    );
    return;
  }
  for (let s = 0; s < count; s++) {
    const z = z0 + ((z1 - z0) * (s + 1)) / count,
      y = y1 - ((y1 - y0) * s) / count;
    const p = (x, h, d) => {
      const [a, b] = q(x, d);
      return [a, h, b];
    };
    const [back, low] = [z0 + ((z1 - z0) * s) / count, y - (y1 - y0) / count];
    quad4(out, 'paving', p(-half, y, z), p(half, y, z), p(half, y, back), p(-half, y, back), tread);
    quad4(out, 'paving', p(-half, low, z), p(half, low, z), p(half, y, z), p(-half, y, z), pale);
  }
}

function terrace(out, tier) {
  const arc = [2, 3, 5, 8][tier],
    outer = [],
    inner = [];
  for (let k = 0; k < 4; k++) {
    const q = turn(k);
    // Quarter from the steps on +z round to the steps on +x.
    const edge = [
      [8.9, 27.6],
      [18.9, 27.6],
    ];
    const back = [
      [8.9, 27],
      [18.4, 27],
    ];
    for (let i = 0; i <= arc; i++) {
      const t = (i / arc) * (Math.PI / 2);
      edge.push([18.9 + 8 * Math.sin(t), 18.9 + 8 * Math.cos(t)]);
      back.push([18.7 + 7.7 * Math.sin(t), 18.7 + 7.7 * Math.cos(t)]);
    }
    edge.push([27.6, 18.9], [27.6, 8.9]);
    back.push([27, 18.4], [27, 8.9]);
    outer.push(edge.map((p) => q(...p)));
    inner.push(back.map((p) => q(...p)));
  }
  prism(out, 'ashlar', outer.flat(), DEEP, TERRACE, stone, { top: floor, topSlot: 'paving' });
  outer.forEach(
    (edge, k) =>
      tier > 0 &&
      prism(out, 'granite', [...edge, ...[...inner[k]].reverse()], TERRACE, TERRACE + 0.75, pale),
  );
  const court = [],
    bend = [1, 2, 3, 5][tier];
  for (let k = 0; k < 4; k++)
    for (let i = 0; i <= bend; i++) {
      const t = (i / bend) * (Math.PI / 2);
      court.push(turn(k)(17 + 5.5 * Math.sin(t), 17 + 5.5 * Math.cos(t)));
    }
  prism(out, 'paving', court, TERRACE - 0.3, COURT, pale, { top: bed });
  for (let k = 0; k < 4; k++) {
    const q = turn(k);
    steps(out, q, 9, 27.6, 33.6, 0, TERRACE, [1, 1, 10, 19][tier]);
    slabBox(out, 'paving', q, -9, 9, 27.6, 33.6, DEEP, 0.02, tread);
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-10.2, -9] : [9, 10.2];
      slabBox(out, 'ashlar', q, a, b, 27.5, 33.9, DEEP, TERRACE + 0.55, stone);
      if (tier > 1)
        slabBox(
          out,
          'granite',
          q,
          a - 0.1,
          b + 0.1,
          27.4,
          34,
          TERRACE + 0.55,
          TERRACE + 0.82,
          pale,
          { bottom: true },
        );
    }
  }
}

const COLUMNS = Array.from({ length: 8 }, (_, i) => -9.8 + 2.8 * i);
function column(out, x, z, tier) {
  const sides = [4, 6, 12, 36][tier];
  const shaft =
    tier > 2
      ? [
          [0.62, PORCH - 0.1],
          [0.61, PORCH + 2],
          [0.5, BEAM - 0.72],
        ]
      : [
          [0.6, PORCH - 0.1],
          [0.5, tier > 1 ? BEAM - 0.4 : BEAM + 0.05],
        ];
  lathe(out, 'granite', [x, z], shaft, sides, pale, tier > 2 ? 0.93 : 1, tier > 0);
  if (tier < 2) return;
  lathe(
    out,
    'granite',
    [x, z],
    [
      [0.5, BEAM - 0.74],
      [0.54, BEAM - 0.66],
      [0.72, BEAM - 0.36],
    ],
    Math.min(sides, 18),
    pale,
  );
  slabBox(
    out,
    'granite',
    turn(0),
    x - 0.76,
    x + 0.76,
    z - 0.76,
    z + 0.76,
    BEAM - 0.36,
    BEAM + 0.02,
    pale,
    { bottom: true },
  );
}
/** Porch with steps, columns, entablature, sculpted pediment and gabled roof; k = 0 or 2. */
function porch(out, k, tier) {
  const q = turn(k),
    box = (slot, x0, x1, z0, z1, y0, y1, color, options) =>
      slabBox(out, slot, q, x0, x1, z0, z1, y0, y1, color, options);
  const p = (x, y, z) => {
    const [a, b] = q(x, z);
    return [a, y, b];
  };
  box('paving', -10.7, 10.7, 13, 19, TERRACE - 0.5, PORCH, base, { top: tread });
  steps(out, q, 9.2, 19, 23.2, TERRACE, PORCH, [1, 1, 7, 14][tier]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-10.4, -9.2] : [9.2, 10.4];
    box('granite', a, b, 18.9, 21.5, TERRACE - 0.5, 5.5, stone);
    box('granite', a, b, 21.5, 23.3, TERRACE - 0.5, 6.7, stone);
    if (tier > 1) {
      box('granite', a - 0.1, b + 0.1, 21.4, 23.4, 6.7, 6.95, pale, { bottom: true });
      lathe(
        out,
        'carved',
        q((a + b) / 2, 22.4),
        [
          [0.4, 6.94],
          [0.28, 7.2],
          [0.48, 8.0],
          [0.72, 8.3],
          [0.72, 8.45],
        ],
        tier > 2 ? 12 : 8,
        pale,
      );
    }
  }
  for (const x of COLUMNS) {
    const [a, b] = q(x, 18);
    column(out, a, b, tier);
  }
  // Entablature.
  box('granite', -10.55, 10.55, 13.4, 18.75, BEAM, EAVES - 0.35, stone, {
    bottom: true,
    top: null,
  });
  box('granite', -11, 11, 13.4, 19.3, EAVES - 0.35, EAVES, pale, { bottom: true });
  if (tier > 1) {
    box('granite', -10.65, 10.65, 18.4, 18.85, BEAM + 0.95, BEAM + 1.08, pale, { bottom: true });
    for (let i = 0; i < 15; i++) {
      const x = -9.8 + 1.4 * i;
      box('carved', x - 0.28, x + 0.28, 18.6, 18.84, BEAM + 1.08, EAVES - 0.35, shade, {
        top: null,
      });
    }
  }
  // Gable: roof planes, raking cornice and tympanum.
  const [w, z0, z1] = [11, 13.4, 19.3],
    rake = 0.38;
  for (const s of [-1, 1]) {
    const face = (a, b, c, d, color, slot = 'granite') =>
      s > 0 ? quad4(out, slot, a, b, c, d, color) : quad4(out, slot, d, c, b, a, color);
    face(
      p(s * w, EAVES + rake, z1),
      p(s * w, EAVES + rake, z0),
      p(0, RIDGE + rake, z0),
      p(0, RIDGE + rake, z1),
      slab,
      'roof',
    );
    face(
      p(s * w, EAVES, z1),
      p(s * w, EAVES, z0),
      p(s * w, EAVES + rake, z0),
      p(s * w, EAVES + rake, z1),
      pale,
    );
    face(
      p(s * w, EAVES, z1),
      p(s * w, EAVES + rake, z1),
      p(0, RIDGE + rake, z1),
      p(0, RIDGE, z1),
      pale,
    );
    face(
      p(0, RIDGE, z1),
      p(0, RIDGE, z1 - 0.95),
      p(s * w, EAVES, z1 - 0.95),
      p(s * w, EAVES, z1),
      shade,
    );
  }
  tri(
    out,
    'granite',
    p(-w, EAVES, z1 - 0.95),
    p(w, EAVES, z1 - 0.95),
    p(0, RIDGE, z1 - 0.95),
    shade,
  );
  if (tier < 2) return;
  const crowd = tier > 2 ? 15 : 9;
  for (let i = 0; i < crowd; i++) {
    const x = -8.4 + (16.8 * i) / (crowd - 1),
      room = (RIDGE - EAVES) * (1 - Math.abs(x) / w) - 0.2,
      tall = room * (i === (crowd - 1) / 2 ? 0.95 : 0.72 + 0.16 * (i % 2)),
      wide = Math.min(0.5, 0.24 + tall * 0.13);
    const [a, b] = q(x, z1 - 0.72);
    lathe(
      out,
      'carved',
      [a, b],
      [
        [wide, EAVES + 0.01],
        [wide * 0.8, EAVES + tall * 0.5],
        [wide * 0.55, EAVES + tall * 0.78],
        [wide * 0.2, EAVES + tall * 0.82],
        [wide * 0.42, EAVES + tall * 0.9],
        [wide * 0.3, EAVES + tall * 0.98],
        [0.03, EAVES + tall],
      ],
      tier > 2 ? 7 : 5,
      pale,
    );
  }
  box('carved', -0.45, 0.45, z1 - 0.7, z1 - 0.1, RIDGE + rake - 0.1, RIDGE + rake + 0.55, pale);
  // Three tall openings to the sanctuary behind the middle columns, with bronze gates; pilasters beside them.
  for (const x of [-2.8, 0, 2.8]) {
    box('door', x - 1, x + 1, 13.5, 13.98, PORCH - 0.1, BEAM - 0.35, black);
    box('door', x - 0.9, x + 0.9, 13.9, 14.06, PORCH - 0.1, PORCH + 2.3, bronze);
  }
  for (const x of [-9.8, -7, -4.2, 4.2, 7, 9.8])
    box('granite', x - 0.35, x + 0.35, 13.5, 13.95, PORCH - 0.1, BEAM, pale);
}

/** Square temple with its four corner piers. */
function temple(out, tier) {
  // Outline of the city footprints: |x| <= 13.6 at the corner piers, 12.5 between them.
  const outline = (g) => [
    [13.6 + g, 13.7 + g],
    [13.6 + g, 9.3 - g],
    [12.5 + g, 9.3 - g],
    [12.5 + g, -9.3 + g],
    [13.6 + g, -9.3 + g],
    [13.6 + g, -13.7 - g],
    [-13.6 - g, -13.7 - g],
    [-13.6 - g, -9.3 + g],
    [-12.5 - g, -9.3 + g],
    [-12.5 - g, 9.3 - g],
    [-13.6 - g, 9.3 - g],
    [-13.6 - g, 13.7 + g],
  ];
  const roof = { top: flat, topSlot: 'roof' };
  if (tier === 0) prism(out, 'ashlar', outline(0), TERRACE - 0.5, CORNICE, stone, roof);
  else prism(out, 'ashlar', outline(0), TERRACE - 0.5, CORNICE - 0.5, stone, { top: null });
  // Blocks on the corner piers, higher than the walls between them.
  for (let k = 0; k < 4; k++) {
    const q = turn(k),
      cap = tier > 1 ? BODY - 0.45 : BODY;
    slabBox(out, 'ashlar', q, 9.3, 13.6, 9.3, 13.6, CORNICE - 0.1, cap, stone, roof);
    if (tier > 1)
      slabBox(out, 'granite', q, 9.2, 13.7, 9.2, 13.7, cap, BODY, pale, { bottom: true });
  }
  prism(out, 'ashlar', square(9.7), CORNICE - 0.5, tier > 1 ? ATTIC - 0.8 : ATTIC, stone, roof);
  if (tier === 0) return;
  prism(out, 'granite', outline(0.22), TERRACE - 0.5, PORCH, base);
  prism(out, 'granite', outline(0.3), CORNICE - 0.5, CORNICE, pale, { ...roof, bottom: tier > 1 });
  if (tier < 2) return;
  prism(out, 'granite', outline(0.1), CORNICE - 1.6, CORNICE - 1.4, pale, { bottom: true });
  parapet(out, 'granite', 9.7, 0.6, ATTIC - 0.8, ATTIC, pale);
  prism(out, 'granite', square(9.95), ATTIC - 1.35, ATTIC - 0.95, pale, { bottom: true });
}
function pyramid(out, tier) {
  prism(out, 'ashlar', square(7.65), ATTIC - 1, DRUM, stone, { top: slate[0], topSlot: 'roof' });
  if (tier > 1) prism(out, 'granite', square(7.8), DRUM - 0.75, DRUM - 0.1, pale, { bottom: true });
  const half = (y) => 7.5 - ((7.5 - 2.4) * (y - DRUM)) / (CROWN - DRUM);
  if (tier === 0)
    for (let k = 0; k < 4; k++) {
      const q = turn(k),
        p = (x, y, z) => {
          const [a, b] = q(x, z);
          return [a, y, b];
        };
      quad4(
        out,
        'roof',
        p(-7.5, DRUM, 7.5),
        p(7.5, DRUM, 7.5),
        p(2.4, CROWN, 2.4),
        p(-2.4, CROWN, 2.4),
        slate[0],
      );
      if (k === 0)
        quad4(
          out,
          'roof',
          p(-2.4, CROWN, 2.4),
          p(2.4, CROWN, 2.4),
          p(2.4, CROWN, -2.4),
          p(-2.4, CROWN, -2.4),
          slate[1],
        );
    }
  else {
    const count = tier > 1 ? 13 : 7;
    for (let s = 0; s < count; s++) {
      const [y0, y1] = [
        DRUM + ((CROWN - DRUM) * s) / count,
        DRUM + ((CROWN - DRUM) * (s + 1)) / count,
      ];
      const h = tier > 1 ? half(y0) - 0.02 : half((y0 + y1) / 2);
      prism(out, 'roof', square(h), y0 - 0.05, y1, slate[s % 2], { top: slate[0] });
    }
  }
  // Crown after a Greek choragic monument: drum, spreading leaves and tip.
  const n = [4, 6, 10, 16][tier];
  if (tier > 0) prism(out, 'carved', square(1.1), CROWN - 0.05, CROWN + 0.3, dark);
  lathe(
    out,
    'carved',
    [0, 0],
    [
      [0.62, CROWN],
      [0.55, CROWN + 1.05],
      [0.95, CROWN + 1.4],
      [0.5, CROWN + 1.65],
      [0.3, CROWN + 2],
      [0.05, TOP],
    ],
    n,
    dark,
  );
}
/** The four groups of figures on stepped blocks at the corners of the temple. */
function groups(out, tier) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const box = (x0, x1, z0, z1, y0, y1, color) =>
        slabBox(
          out,
          'granite',
          turn(0),
          Math.min(sx * x0, sx * x1),
          Math.max(sx * x0, sx * x1),
          Math.min(sz * z0, sz * z1),
          Math.max(sz * z0, sz * z1),
          y0,
          y1,
          color,
        );
      box(13.3, 18, 9.9, 13.5, TERRACE - 0.5, 5.2, base);
      box(13.3, 16.8, 10.2, 13.2, 5.2, 6.3, stone);
      const figure = (x, z, y, tall, wide) =>
        lathe(
          out,
          'carved',
          [sx * x, sz * z],
          [
            [wide, y],
            [wide * 0.85, y + tall * 0.4],
            [wide * 0.95, y + tall * 0.68],
            [wide * 0.4, y + tall * 0.8],
            [wide * 0.42, y + tall * 0.9],
            [wide * 0.3, y + tall * 0.98],
            [0.03, y + tall],
          ],
          tier > 2 ? 9 : 6,
          shade,
        );
      if (tier === 0) box(14, 16.2, 10.8, 12.6, 6.3, 8.4, shade);
      else {
        figure(14.7, 11.7, 6.25, 2.9, 0.62);
        figure(15.9, 11, 6.25, 1.9, 0.52);
        figure(15.9, 12.4, 6.25, 1.9, 0.52);
        if (tier > 1) box(16.2, 17.7, 10.9, 12.5, 5.2, 6, dark);
      }
    }
}
function build(out, tier) {
  terrace(out, tier);
  temple(out, tier);
  for (const k of [0, 2]) porch(out, k, tier);
  pyramid(out, tier);
  groups(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
