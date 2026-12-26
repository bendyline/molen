/** Museu de Artes e Ofícios: the 1922 Estação Central with its clock tower, the long museum halls beside the tracks and the lower second station. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.84 },
  shed: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4b5456',
    name: 'Hall glazing and dark openings',
    roughness: 0.5,
  },
};
const yellow = rgb('e6c36c'),
  ochre = rgb('d9a441'),
  white = rgb('e9e6dc'),
  stone = rgb('b9b7ae'),
  stoneDark = rgb('a5a39b'),
  red = rgb('9c3128'),
  tile = rgb('b4583b'),
  dome = rgb('d8d3c2'),
  dark = rgb('34383a'),
  glass = rgb('5d6d72'),
  shedTint = rgb('8e9290'),
  face = rgb('d8e2ea');

// The front wall of the station stands at z = 10. All lengths below count from that wall.
const FRONT = 10;
const END = 28.2; // half length of the mapped main building
const DEEP = -10.6; // rear wall, where the platform hall begins
const FOOT = -3.5;
const YARD = -9; // the terrain falls away under the northern halls

function hex(out, slot, x0, x1, y0, y1, z0, z1, tint, skip = '') {
  const [a, b] = [z0 + FRONT, z1 + FRONT];
  const put = (name, points, n) => {
    if (!skip.includes(name)) quad(out, slot, points, n, tint);
  };
  put(
    'f',
    [
      [x0, y0, b],
      [x1, y0, b],
      [x1, y1, b],
      [x0, y1, b],
    ],
    [0, 0, 1],
  );
  put(
    'b',
    [
      [x1, y0, a],
      [x0, y0, a],
      [x0, y1, a],
      [x1, y1, a],
    ],
    [0, 0, -1],
  );
  put(
    'l',
    [
      [x0, y0, a],
      [x0, y0, b],
      [x0, y1, b],
      [x0, y1, a],
    ],
    [-1, 0, 0],
  );
  put(
    'r',
    [
      [x1, y0, b],
      [x1, y0, a],
      [x1, y1, a],
      [x1, y1, b],
    ],
    [1, 0, 0],
  );
  put(
    't',
    [
      [x0, y1, b],
      [x1, y1, b],
      [x1, y1, a],
      [x0, y1, a],
    ],
    [0, 1, 0],
  );
  put(
    'u',
    [
      [x0, y0, a],
      [x1, y0, a],
      [x1, y0, b],
      [x0, y0, b],
    ],
    [0, -1, 0],
  );
}

/** A vertical plane: `front`, `back`, `left` or `right`, at one distance from the origin. */
const plane = (side, at) => {
  const [ux, uz, nx, nz] = {
    front: [1, 0, 0, 1],
    back: [-1, 0, 0, -1],
    right: [0, -1, 1, 0],
    left: [0, 1, -1, 0],
  }[side];
  const point = (s, y, d) =>
    nx ? [nx * at + nx * d, y, s * uz * 1 + FRONT] : [s * ux, y, nz * at + nz * d + FRONT];
  return { n: [nx, 0, nz], point, sign: nx ? uz : ux };
};
/** Rectangle on a plane between two horizontal positions (x for front and back, z for the ends). */
function panel(out, slot, p, s0, s1, y0, y1, d, tint) {
  const [a, b] = p.sign > 0 ? [s0, s1] : [s1, s0];
  const at = (s, y) => p.point(p.sign * s, y, d);
  quad(out, slot, [at(a, y0), at(b, y0), at(b, y1), at(a, y1)], p.n, tint);
}
/** Round-headed opening on a plane. */
function arch(out, slot, p, s, half, y0, crown, d, tint, steps = 8) {
  const at = (h, y) => p.point(p.sign * h, y, d);
  const spring = crown - half;
  const ring = [at(s - p.sign * half, y0), at(s + p.sign * half, y0)];
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps;
    ring.push(at(s + p.sign * half * Math.cos(a), spring + half * Math.sin(a)));
  }
  out.addConvexPolygon(slot, 'palette:#ffffff', ring, p.n, ([x, y, z]) => [x + z, y], tint);
}
/** Red shutters under a small light, in a white frame. */
function shutter(out, p, s, half, y0, y1, detail) {
  if (detail > 1)
    panel(out, 'trim', p, s - half - 0.14, s + half + 0.14, y0 - 0.12, y1 + 0.16, 0.04, white);
  panel(out, 'wall', p, s - half, s + half, y0, y1, 0.09, red);
  if (detail > 1)
    panel(out, 'glass', p, s - half + 0.08, s + half - 0.08, y1 - 0.62, y1 - 0.1, 0.13, dark);
  if (detail > 2) {
    panel(out, 'wall', p, s - 0.03, s + 0.03, y0, y1 - 0.66, 0.13, dark);
    for (const t of [-1, 1])
      panel(
        out,
        'wall',
        p,
        s + t * half * 0.5 - half * 0.32,
        s + t * half * 0.5 + half * 0.32,
        y0 + 0.14,
        y1 - 0.8,
        0.125,
        rgb('b1433a'),
      );
  }
}
/** Projecting cornice around a block, in two steps. */
function cornice(out, x0, x1, z0, z1, y, by, detail) {
  if (detail > 1)
    hex(
      out,
      'trim',
      x0 - by * 0.45,
      x1 + by * 0.45,
      y - 0.42,
      y - 0.18,
      z0 - by * 0.45,
      z1 + by * 0.45,
      white,
    );
  hex(out, 'wall', x0 - by, x1 + by, y - 0.19, y, z0 - by, z1 + by, yellow);
}
/** Balustrade or parapet along x (z0 = z1) or along z (x0 = x1). */
function rail(out, x0, x1, z0, z1, y0, y1, detail, solid = false) {
  const alongX = x1 - x0 > z1 - z0,
    t = 0.14;
  const [a, b] = alongX ? [x0, x1] : [z0, z1],
    c = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2;
  const bar = (s0, s1, v0, v1, w, tint) =>
    alongX
      ? hex(out, 'trim', s0, s1, v0, v1, c - w, c + w, tint, detail < 2 ? 'u' : '')
      : hex(out, 'trim', c - w, c + w, v0, v1, s0, s1, tint, detail < 2 ? 'u' : '');
  if (solid || detail < 3) {
    bar(a, b, y0, y1, t * 0.7, solid ? yellow : white);
    if (detail < 2) return;
    if (solid) bar(a, b, y1 - 0.12, y1 + 0.04, t + 0.04, white);
  } else {
    bar(a, b, y0, y0 + 0.16, t, white);
    bar(a, b, y1 - 0.15, y1, t, white);
    const n = Math.max(1, Math.round((b - a) / 0.36));
    for (let i = 0; i < n; i++) {
      const s = a + ((b - a) * (i + 0.5)) / n;
      bar(s - 0.07, s + 0.07, y0 + 0.14, y1 - 0.14, 0.07, white);
    }
  }
  const posts = Math.max(1, Math.round((b - a) / 2));
  if (detail > 1)
    for (let i = 0; i <= posts; i++) {
      const s = a + ((b - a) * i) / posts;
      bar(
        Math.max(a, s - 0.17),
        Math.min(b, s + 0.17),
        y0,
        y1 + (solid ? 0.36 : 0.1),
        t + 0.07,
        white,
      );
    }
}

/** Two-storey corner pavilion: rusticated stone with an arch, a tall window between white piers, cornice and parapet. */
function pavilion(out, side, rear, detail) {
  const x0 = side > 0 ? 22.9 : -END,
    x1 = side > 0 ? END : -22.9,
    z0 = rear ? DEEP : -3.7,
    z1 = rear ? -7.4 : 0;
  hex(out, 'stone', x0, x1, FOOT, 6.2, z0, z1, stone);
  hex(out, 'wall', x0 + 0.2, x1 - 0.2, 6.2, 12.7, z0 + 0.2, z1 - 0.2, yellow);
  cornice(out, x0 + 0.2, x1 - 0.2, z0 + 0.2, z1 - 0.2, 13.1, 0.85, detail);
  hex(out, 'trim', x0 + 0.1, x1 - 0.1, 13.05, 14.1, z0 + 0.1, z1 - 0.1, yellow);
  if (detail === 0) return;
  hex(out, 'trim', x0 - 0.12, x1 + 0.12, 5.95, 6.25, z0 - 0.12, z1 + 0.12, stoneDark);
  if (detail > 1)
    for (const x of [x0 + 0.35, x1 - 0.35])
      for (const z of [z0 + 0.35, z1 - 0.35])
        hex(out, 'trim', x - 0.32, x + 0.32, 13.05, 14.55, z - 0.32, z + 0.32, white);
  const mid = (x0 + x1) / 2,
    zm = (z0 + z1) / 2;
  const views = [
    [plane(side > 0 ? 'right' : 'left', END), zm, (z1 - z0) / 2, 0.2],
    [rear ? plane('back', -DEEP) : plane('front', 0), mid, (x1 - x0) / 2, 0.2],
  ];
  for (const [p, s, half, inset] of views) {
    const up = { ...p, point: (h, y, d) => p.point(h, y, d - inset) };
    if (!(rear && p.n[2] !== 0)) {
      if (detail > 1) arch(out, 'stone', p, s, 1.22, 0.9, 4.98, 0.04, stoneDark);
      arch(out, 'wall', p, s, 1.02, 0.9, 4.78, 0.08, rear ? glass : ochre);
      if (detail > 1 && !rear) arch(out, 'glass', p, s, 0.55, 1.6, 4.1, 0.12, dark);
    }
    for (const t of [-1, 1])
      panel(
        out,
        'trim',
        up,
        s + t * (half - 0.62) - 0.4,
        s + t * (half - 0.62) + 0.4,
        6.4,
        11.6,
        0.06,
        white,
      );
    shutter(out, up, s, 0.62, 7.6, 10.4, detail);
    if (detail > 1) {
      for (const t of [-1, 1]) {
        panel(out, 'wall', up, s + t * 1.12 - 0.13, s + t * 1.12 + 0.13, 7.6, 10.4, 0.09, red);
        panel(out, 'glass', up, s + t * 1.05 - 0.2, s + t * 1.05 + 0.2, 11.05, 11.45, 0.05, dark);
      }
      panel(out, 'glass', up, s - 0.62, s + 0.62, 11.05, 11.45, 0.05, dark);
    }
  }
}

/** Long wing between pavilion and center: open loggia below, seven windows behind a balustrade above. */
function wing(out, side, detail) {
  const x0 = side > 0 ? 9.4 : -22.9,
    x1 = side > 0 ? 22.9 : -9.4;
  const front = plane('front', 0),
    back = plane('back', -DEEP);
  // Loggia: floor, rear wall, lintel.
  hex(out, 'stone', x0, x1, FOOT, 0.9, -3, 0.25, stone);
  hex(out, 'wall', x0, x1, 0.9, 6.1, DEEP, -2.9, ochre, 'lr');
  hex(out, 'stone', x0, x1, 5.05, 6.2, -2.95, 0, stone, 'lr');
  hex(out, 'wall', x0, x1, 6.2, 11.3, DEEP, -1.2, yellow, 'lru');
  cornice(out, x0 + 0.5, x1 - 0.5, DEEP, -1.2, 11.65, 0.5, detail);
  // Low red roof behind the parapet.
  hex(out, 'roof', x0, x1, 11.6, 12.1, DEEP + 0.6, -1.7, tile, 'lru');
  rail(out, x0, x1, -1.2, -1.2, 11.65, 12.4, detail, true);
  rail(out, x0, x1, DEEP + 0.2, DEEP + 0.2, 11.65, 12.4, detail, true);
  if (detail === 0) {
    panel(
      out,
      'wall',
      { ...front, point: (h, y, d) => front.point(h, y, d - 1.2) },
      x0 + 0.8,
      x1 - 0.8,
      7.7,
      10,
      0.05,
      red,
    );
    return;
  }
  hex(out, 'trim', x0, x1, 5.95, 6.25, -0.5, 0.12, stoneDark, 'lr');
  rail(out, x0, x1, 0, 0, 6.25, 7.3, detail);
  const inner = { ...front, point: (h, y, d) => front.point(h, y, d - 2.9) },
    upper = { ...front, point: (h, y, d) => front.point(h, y, d - 1.2) };
  for (let i = 0; i < 6; i++) {
    const x = side * (21.9 - i * 1.99);
    tube(
      out,
      'stone',
      [x, 0.9, -0.4 + FRONT],
      [x, 5.05, -0.4 + FRONT],
      0.3,
      stone,
      [0, 4, 8, 12][detail],
    );
    if (detail > 1) {
      hex(out, 'stone', x - 0.36, x + 0.36, 4.86, 5.06, -0.76, -0.04, stoneDark);
      hex(out, 'stone', x - 0.38, x + 0.38, 0.9, 1.08, -0.78, -0.02, stoneDark);
    }
    arch(
      out,
      'glass',
      inner,
      side * (20.9 - i * 1.99),
      0.5,
      1.7,
      4.4,
      0.05,
      dark,
      detail > 1 ? 8 : 4,
    );
  }
  for (let i = 0; i < 7; i++) {
    const x = side * (21.6 - i * 1.83);
    shutter(out, upper, x, 0.6, 7.5, 9.95, detail);
    shutter(out, back, x, 0.52, 7.5, 9.95, detail);
    if (detail > 1) {
      panel(
        out,
        'trim',
        upper,
        x - side * 0.92 - 0.2,
        x - side * 0.92 + 0.2,
        6.3,
        10.6,
        0.05,
        white,
      );
      panel(
        out,
        'trim',
        back,
        x - side * 0.92 - 0.2,
        x - side * 0.92 + 0.2,
        6.3,
        10.6,
        0.05,
        white,
      );
    }
  }
}

/** The two recessed ends between the pavilions. */
function ends(out, side, detail) {
  const x0 = side > 0 ? 22.9 : -27.2,
    x1 = side > 0 ? 27.2 : -22.9;
  hex(out, 'wall', x0, x1, FOOT, 11.6, -7.4, -3.7, yellow, 'fb');
  hex(
    out,
    'stone',
    side > 0 ? x1 - 0.1 : x0 - 1,
    side > 0 ? x1 + 1 : x0 + 0.1,
    FOOT,
    0.9,
    -7.4,
    -3.7,
    stone,
    'fb',
  );
  hex(
    out,
    'stone',
    side > 0 ? x1 - 0.1 : x0 - 0.9,
    side > 0 ? x1 + 0.9 : x0 + 0.1,
    5.05,
    6.2,
    -7.4,
    -3.7,
    stone,
    'fb',
  );
  if (detail === 0) return;
  const p = plane(side > 0 ? 'right' : 'left', 27.2);
  arch(out, 'glass', p, -5.55, 0.85, 0.9, 4.4, 0.06, dark);
  arch(out, 'wall', p, -5.55, 0.8, 6.3, 9.7, 0.08, red);
  for (const z of [-6.5, -4.6])
    tube(
      out,
      'stone',
      [side * 27.8, 0.9, z + FRONT],
      [side * 27.8, 5.05, z + FRONT],
      0.3,
      stone,
      [0, 4, 8, 12][detail],
    );
  rail(out, side * 28 - 0.1, side * 28 + 0.1, -7.4, -3.7, 6.25, 7.3, detail);
}

/** Tall center in three steps, with the stone porch and the clock tower. */
function center(out, detail) {
  const front = plane('front', 1.4),
    second = plane('front', 5.2);
  // Ground storey in stone.
  hex(out, 'stone', -9.5, 9.5, FOOT, 6.2, DEEP, 1.5, stone);
  hex(out, 'stone', -6.1, 6.1, FOOT, 6.2, 1.4, 5.3, stone);
  // Upper storeys.
  hex(out, 'wall', -9.4, 9.4, 6.2, 13.7, DEEP, 1.4, yellow);
  hex(out, 'wall', -5.4, 5.4, 6.2, 13.7, 1.3, 5.2, yellow);
  cornice(out, -9.4, 9.4, DEEP, 1.4, 14.2, 0.8, detail);
  cornice(out, -5.4, 5.4, 1, 5.2, 14.22, 0.8, detail);
  for (const s of [-1, 1]) {
    const a = s > 0 ? 5.6 : -9.3,
      b = s > 0 ? 9.3 : -5.6;
    rail(out, a, b, 1.2, 1.2, 14.2, 15.5, detail);
    rail(out, s * 9.3 - 0.1, s * 9.3 + 0.1, DEEP, 1.2, 14.2, 15.5, detail);
  }
  rail(out, -9.3, 9.3, DEEP + 0.15, DEEP + 0.15, 14.2, 15.5, detail);
  hex(out, 'wall', -5.3, 5.3, 14.2, 15.8, 1.4, 5, yellow);
  hex(out, 'roof', -8.8, 8.8, 14.15, 14.7, DEEP + 0.8, 0.8, tile, 'u');
  // Porch: entablature on four front piers and two side piers, with a balcony above.
  hex(out, 'stone', -6.3, 6.3, 4.85, 6.05, 5.2, 10.6, stone);
  hex(out, 'stone', -6.6, 6.6, 6, 6.2, 5.2, 10.9, stoneDark);
  hex(out, 'stone', -6.8, 6.8, FOOT, 0.55, 5.2, 11, stone);
  for (const x of [-5.25, -1.9, 1.95, 5.3])
    hex(out, 'stone', x - 0.56, x + 0.56, 0.5, 4.9, 9.3, 10.4, stone);
  for (const x of [-5.25, 5.3]) hex(out, 'stone', x - 0.56, x + 0.56, 0.5, 4.9, 5.2, 6.1, stone);
  panel(
    out,
    'glass',
    { ...second, point: (h, y, d) => second.point(h, y, d + 0.1) },
    -4.4,
    4.4,
    0.55,
    4.8,
    0.06,
    dark,
  );
  rail(out, -6.2, 6.2, 10.4, 10.4, 6.2, 7.2, detail);
  for (const s of [-1, 1]) rail(out, s * 6.2 - 0.1, s * 6.2 + 0.1, 5.3, 10.3, 6.2, 7.2, detail);
  // Steps and the four lamp piers in front of the porch.
  hex(out, 'stone', -8.6, 8.6, FOOT, 0.28, 5.2, 12, stoneDark);
  if (detail > 0)
    for (const x of [-5.25, -1.9, 1.95, 5.3]) {
      hex(out, 'stone', x - 0.42, x + 0.42, 0.2, 2.4, 11.4, 12.2, stone);
      if (detail > 1)
        tube(out, 'trim', [x, 2.4, 11.8 + FRONT], [x, 4.2, 11.8 + FRONT], 0.07, dark, 5);
      if (detail > 1) hex(out, 'trim', x - 0.17, x + 0.17, 4.15, 4.5, 11.63, 11.97, white);
    }
  if (detail > 0) {
    for (const s of [-1, 1]) {
      // Doors and upper windows of the two steps.
      arch(
        out,
        'glass',
        { ...front, point: (h, y, d) => front.point(h, y, d + 0.1) },
        s * 7.6,
        0.85,
        0.9,
        4.5,
        0.06,
        dark,
      );
      shutter(out, front, s * 7.6, 0.64, 7.3, 10.2, detail);
      shutter(out, second, s * 3.85, 0.66, 7.7, 10.2, detail);
      for (const [p, x] of [
        [front, 9],
        [front, 5.95],
        [second, 5.05],
      ])
        panel(out, 'trim', p, s * x - 0.34, s * x + 0.34, 6.4, 13.2, 0.07, white);
      const flank = plane(s > 0 ? 'right' : 'left', 5.4),
        outer = plane(s > 0 ? 'right' : 'left', 9.4),
        low = plane(s > 0 ? 'right' : 'left', 6.1);
      shutter(out, flank, 3.3, 0.66, 7.7, 10.2, detail);
      shutter(out, outer, 0.1, 0.55, 7.3, 10.2, detail);
      arch(out, 'glass', low, 3.3, 0.9, 0.9, 4.5, 0.06, dark);
      if (detail > 1) {
        // Little gables over the outer windows.
        const g = [
          front.point(s * 7.6 - 0.95, 11, 0.12),
          front.point(s * 7.6 + 0.95, 11, 0.12),
          front.point(s * 7.6, 11.75, 0.12),
        ];
        out.addConvexPolygon('trim', 'palette:#ffffff', g, front.n, ([x, y]) => [x, y], white);
        panel(out, 'trim', second, s * 3.85 - 0.8, s * 3.85 + 0.8, 11, 12.7, 0.06, white);
        panel(out, 'wall', second, s * 3.85 - 0.66, s * 3.85 + 0.66, 11.14, 12.56, 0.1, yellow);
      }
    }
    // Rear bay toward the tracks: a tall arch under a raised wall.
    const back = plane('back', -DEEP);
    hex(out, 'wall', -2.2, 2.2, 14.2, 16.4, DEEP, DEEP + 0.6, yellow);
    arch(out, 'wall', back, 0, 1, 7.3, 12.4, 0.08, red);
    for (const x of [-7.6, -4.9, 4.9, 7.6]) shutter(out, back, x, 0.55, 7.5, 10.2, detail);
  }
}

function tower(out, detail) {
  const zc = 7.65,
    r = 2.45;
  const views = [
    [plane('front', zc + r), 0],
    [plane('left', r), zc],
    [plane('right', r), zc],
  ];
  hex(out, 'wall', -r, r, 6.2, 13.8, zc - r, zc + r, yellow);
  cornice(out, -r, r, zc - r, zc + r, 14.3, 0.62, detail);
  hex(out, 'wall', -r - 0.05, r + 0.05, 14.3, 19.5, zc - r - 0.05, zc + r + 0.05, yellow);
  cornice(out, -r, r, zc - r, zc + r, 20.05, 0.5, detail);
  for (const [p, s] of views) {
    if (detail > 0) {
      if (detail > 1) arch(out, 'trim', p, s, 1.5, 7.2, 12.35, 0.05, white, 12);
      arch(out, 'wall', p, s, 1.3, 7.2, 12.15, 0.1, red, detail > 1 ? 12 : 6);
      if (detail > 1) {
        panel(out, 'trim', p, s - 1.3, s + 1.3, 10.2, 10.42, 0.15, yellow);
        for (const t of [-0.62, 0.62])
          panel(out, 'trim', p, s + t - 0.1, s + t + 0.1, 7.2, 12, 0.14, yellow);
        for (const t of [-1, 1])
          panel(out, 'trim', p, s + t * 2.02 - 0.36, s + t * 2.02 + 0.36, 6.4, 13.2, 0.07, white);
      }
    }
  }
  // Clocks, corner figures and a gable on all four sides.
  const four = [...views, [plane('back', r - zc), 0]];
  for (const [p, s] of four) {
    const base = 20.05;
    const g = [-1, 1].map((t) => p.point(p.sign * (s + p.sign * t * 2.7), base, 0.4));
    const top = p.point(p.sign * s, 21.7, 0.4);
    out.addConvexPolygon(
      'trim',
      'palette:#ffffff',
      [g[0], g[1], top],
      p.n,
      ([x, y, z]) => [x + z, y],
      yellow,
    );
    // Sloping sides of the gable run back into the dome.
    const far = p.point(p.sign * s, 21.7, -1.6);
    const ends = [-1, 1].map((t) => p.point(p.sign * (s + p.sign * t * 2.7), base, -1.6));
    for (const [q, w] of [
      [[g[1], ends[1], far, top], 1],
      [[ends[0], g[0], top, far], -1],
    ])
      quad(out, 'trim', q, normalFor(...q.slice(0, 3)), w ? white : white);
    if (detail === 0) continue;
    const disc = (radius, d) =>
      Array.from({ length: detail > 1 ? 20 : 10 }, (_, i, l) => {
        const a = (2 * Math.PI * i) / (detail > 1 ? 20 : 10);
        return p.point(
          p.sign * (s + p.sign * radius * Math.cos(a)),
          17.75 + radius * Math.sin(a),
          d,
        );
      });
    const lay = (ring, tint) =>
      out.addConvexPolygon('trim', 'palette:#ffffff', ring, p.n, ([x, y, z]) => [x + z, y], tint);
    lay(disc(1.12, 0.1), white);
    lay(disc(0.94, 0.15), face);
    if (detail > 1) {
      panel(out, 'trim', p, s - 0.045, s + 0.045, 17.7, 18.45, 0.2, dark);
      panel(out, 'trim', p, s - 0.5, s + 0.04, 17.7, 17.79, 0.2, dark);
      for (const t of [-1, 1]) {
        panel(out, 'trim', p, s + t * 1.9 - 0.36, s + t * 1.9 + 0.36, 14.6, 16.1, 0.12, white);
        const at = p.point(p.sign * (s + t * 1.9), 16.1, 0.24),
          head = p.point(p.sign * (s + t * 1.9), 18.95, 0.24);
        tube(out, 'trim', at, head, 0.24, white, 6);
      }
    }
  }
  // Square dome with curved sides, lantern and mast.
  const ring = (y, h) => [
    [-h, y, zc - h + FRONT],
    [-h, y, zc + h + FRONT],
    [h, y, zc + h + FRONT],
    [h, y, zc - h + FRONT],
  ];
  const steps = [
    [20, 2.15],
    [21.9, 2.15],
    [22.9, 2.05],
    [23.7, 1.75],
    [24.4, 1.3],
    [25, 0.82],
  ].filter((_, i) => detail > 0 || i !== 2);
  for (let i = 0; i + 1 < steps.length; i++) {
    const a = ring(...steps[i]),
      b = ring(...steps[i + 1]);
    for (let k = 0; k < 4; k++) {
      const q = [a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]];
      quad(out, 'trim', q, normalFor(...q.slice(0, 3)), dome);
    }
  }
  hex(out, 'trim', -0.78, 0.78, 24.9, 25.8, zc - 0.78, zc + 0.78, dome);
  hex(out, 'trim', -0.95, 0.95, 25.8, 26, zc - 0.95, zc + 0.95, dome);
  const apex = [0, 26.8, zc + FRONT],
    foot = ring(26, 0.8);
  for (let k = 0; k < 4; k++) {
    const t = [foot[k], foot[(k + 1) % 4], apex];
    out.addConvexPolygon('trim', 'palette:#ffffff', t, normalFor(...t), ([x, , z]) => [x, z], dome);
  }
  tube(out, 'trim', [0, 26.6, zc + FRONT], [0, 30, zc + FRONT], 0.06, dark, 4);
}

/** Low museum halls along the platform on both sides and behind the station. */
function halls(out, detail) {
  const strip = (x0, x1, z0, z1) => {
    hex(out, 'wall', x0 + 0.6, x1 - 0.6, YARD, 0.7, z0 + 0.5, z1 - 0.9, white);
    hex(out, 'glass', x0 + 0.8, x1 - 0.8, 0.7, 4.75, z0 + 0.7, z1 - 1.1, glass, 'tu');
    hex(out, 'shed', x0, x1, 4.7, 5.15, z0, z1, shedTint);
    if (detail === 0) return;
    const n = Math.round((x1 - x0) / (detail > 1 ? 2.6 : 7.8));
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.8 + ((x1 - x0 - 1.6) * i) / n;
      for (const [p, at] of [
        [plane('front', z1 - 1.1), x],
        [plane('back', -(z0 + 0.7)), x],
      ])
        panel(out, 'trim', p, at - 0.06, at + 0.06, 0.7, 4.72, 0.06, white);
    }
    for (const y of [2.6, 3.9])
      for (const p of [plane('front', z1 - 1.1), plane('back', -(z0 + 0.7))])
        panel(out, 'trim', p, x0 + 0.8, x1 - 0.8, y - 0.04, y + 0.04, 0.04, white);
  };
  strip(-177, 59, -24.6, DEEP - 0.05);
}

/** The second station across the tracks: one storey with arched windows, and a taller entrance block. */
function second(out, detail) {
  const z0 = -82,
    z1 = -72.3;
  const body = (x0, x1, a, b, h) => {
    hex(out, 'wall', x0, x1, FOOT, h, a, b, yellow);
    cornice(out, x0, x1, a, b, h + 0.3, 0.45, detail);
    hex(out, 'trim', x0 + 0.1, x1 - 0.1, h + 0.25, h + 1, a + 0.1, b - 0.1, yellow, 'tu');
    // Hipped red roof.
    const [xa, xb, za, zb] = [x0 + 0.3, x1 - 0.3, a + 0.3 + FRONT, b - 0.3 + FRONT],
      half = Math.min(xb - xa, zb - za) / 2,
      y = h + 0.4,
      top = y + half * 0.42;
    const alongX = xb - xa > zb - za;
    const r0 = alongX ? [xa + half, top, (za + zb) / 2] : [(xa + xb) / 2, top, za + half],
      r1 = alongX ? [xb - half, top, (za + zb) / 2] : [(xa + xb) / 2, top, zb - half];
    const c = [
      [xa, y, za],
      [xa, y, zb],
      [xb, y, zb],
      [xb, y, za],
    ];
    const sides = alongX
      ? [
          [c[1], c[2], r1, r0],
          [c[3], c[0], r0, r1],
        ]
      : [
          [c[0], c[1], r1, r0],
          [c[2], c[3], r0, r1],
        ];
    const hips = alongX
      ? [
          [c[0], c[1], r0],
          [c[2], c[3], r1],
        ]
      : [
          [c[3], c[0], r0],
          [c[1], c[2], r1],
        ];
    for (const q of sides) quad(out, 'roof', q, normalFor(...q.slice(0, 3)), tile);
    for (const t of hips)
      out.addConvexPolygon(
        'roof',
        'palette:#ffffff',
        t,
        normalFor(...t),
        ([x, , z]) => [x, z],
        tile,
      );
  };
  body(-72.4, 28.3, z0, z1, 5.6);
  body(-113, -72.6, -87, -76.4, 5.6);
  body(-10.3, 1.8, -94, z0 - 0.05, 8.6);
  hex(out, 'wall', -7.8, -1.3, FOOT, 5, -100, -94, yellow);
  hex(out, 'shed', -8.1, -1, 5, 5.35, -100.3, -94, shedTint);
  if (detail === 0) return;
  const front = plane('front', z1),
    back = plane('back', -z0);
  const n = detail > 1 ? 28 : 14;
  for (let i = 0; i < n; i++) {
    const x = -70.6 + (97.2 * (i + 0.5)) / n;
    arch(out, 'glass', front, x, 0.7, 1.2, 4.3, 0.06, dark, detail > 1 ? 8 : 4);
    if (x < -11.6 || x > 3.1)
      arch(out, 'glass', back, x, 0.7, 1.2, 4.3, 0.06, dark, detail > 1 ? 8 : 4);
    if (detail > 1) panel(out, 'trim', front, x + 1.55, x + 1.9, 0.4, 5.5, 0.05, white);
  }
  for (let i = 0; i < 10; i++) {
    const x = -111 + 4 * i;
    arch(out, 'glass', plane('front', -76.4), x, 0.7, 1.2, 4.3, 0.06, dark, 6);
    arch(out, 'glass', plane('back', 87), x, 0.7, 1.2, 4.3, 0.06, dark, 6);
  }
  for (const s of ['left', 'right']) {
    const p = plane(s, s === 'left' ? 10.3 : 1.8);
    for (const z of [-91.6, -88, -84.4]) {
      arch(out, 'glass', p, z, 0.65, 1.2, 4.1, 0.06, dark, 6);
      shutter(out, p, z, 0.55, 5.6, 7.7, Math.min(detail, 2));
    }
  }
}

function station(out, detail) {
  for (const s of [-1, 1]) {
    for (const rear of [false, true]) pavilion(out, s, rear, detail);
    wing(out, s, detail);
    ends(out, s, detail);
  }
  center(out, detail);
  tower(out, detail);
  halls(out, detail);
  second(out, detail);
}
const over = { over: ['trim', 'glass', 'wall', 'roof', 'shed', 'stone'] };
export const buildSkyline = layered((out) => station(out, 0), over);
export const buildDistrict = layered((out) => station(out, 1), over);
export const buildStreet = layered((out) => station(out, 2), over);
export const buildCloseup = layered((out) => station(out, 3), over);
