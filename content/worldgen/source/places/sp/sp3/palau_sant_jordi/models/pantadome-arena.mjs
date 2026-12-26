/**
 * Palau Sant Jordi: the dark tiled dome with its four pale corner strips and raised crown of round
 * roof lights, the louvred eave, the waving metal roof over the mesh front and the stone porticos at
 * the corners; round it the stone terrace with windows and pierced parapet, the stairs down to the
 * yard, the sunken court and the low training hall. +Z faces the Olympic esplanade (north), +X west,
 * y = 0 is the esplanade. The outlines of hall, dome and crown follow OpenStreetMap; the heights and
 * the levels of terrace, stairs and court are read in the laser survey of the Institut Cartogràfic i
 * Geològic de Catalunya (CC BY 4.0), the finish in open photographs (reference-rights/open-review.md).
 */
import {
  beamPath,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tile: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.42, metallic: 0.05 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.12 },
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  plinth: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.12 },
};
const linear = (hex) =>
  [0, 2, 4].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const color = {
  tile: linear('33363c'),
  rib: linear('62666b'),
  strip: linear('b9b793'),
  rail: linear('b3b6b4'),
  crown: linear('9a9d99'),
  light: linear('d5dbdb'),
  lip: linear('c6c4b8'),
  louvre: linear('3a3d3e'),
  slat: linear('8d8e87'),
  wave: linear('a3a69f'),
  mesh: linear('5d6062'),
  seam: linear('7b7e7f'),
  dark: linear('24282c'),
  door: linear('9aa9b3'),
  stone: linear('d8c6b6'),
  disc: linear('8f8a86'),
  letters: linear('9a7a52'),
  glass: linear('3c4d58'),
  base: linear('cab39d'),
  lattice: linear('a98c78'),
  paving: linear('b89385'),
  yard: linear('8f8d88'),
  white: linear('e2dfd6'),
  cream: linear('ddd6c4'),
  band: linear('c9cfbb'),
  pale: linear('b9c0bb'),
  edge: linear('b1aea6'),
  post: linear('8b7560'),
  flue: linear('a58a68'),
  fan: linear('3d4042'),
  sheet: linear('7d9fc4'),
  shade: linear('45465c'),
  roof: linear('a39e95'),
};
const tint = (rgb, k) => rgb.map((v) => v * k);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const apart = (a, b) => Math.hypot(...minus(a, b));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];
/** Flat convex piece, turned so that it looks away from (or toward) the given side. */
function polygon(out, slot, input, rgb, toward) {
  let points = input.filter((p, i) => apart(p, input[(i + 1) % input.length]) > 0.004);
  if (points.length < 3) return;
  let n = normalFor(...points.slice(0, 3));
  if (toward && n.reduce((sum, v, i) => sum + v * toward[i], 0) < 0) {
    points = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (points.length === 4) {
    const flat = Math.abs(minus(points[3], points[0]).reduce((sum, v, i) => sum + v * n[i], 0));
    if (flat < 0.01) {
      quad(out, slot, points, n, rgb);
      return;
    }
  }
  for (let i = 1; i + 1 < points.length; i++) {
    const t = [points[0], points[i], points[i + 1]];
    if (Math.hypot(...cross(minus(t[1], t[0]), minus(t[2], t[0]))) < 1e-4) continue;
    out.addTriangle(slot, 'palette:#ffffff', t, normalFor(...t), uv, rgb);
  }
}
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** Value of a polyline [[u, value], ...] with rising u; `ease` rounds the turning points. */
function read(line, u, ease = false) {
  if (u <= line[0][0]) return line[0][1];
  const i = line.findIndex((p) => p[0] >= u);
  if (i < 0) return line.at(-1)[1];
  const [a, b] = [line[i - 1], line[i]];
  const t = (u - a[0]) / (b[0] - a[0]);
  return a[1] + (b[1] - a[1]) * (ease ? (1 - Math.cos(Math.PI * t)) / 2 : t);
}

// Heights above the paving of the esplanade, read in the laser survey
const EDGE = 11.2; // dome over the louvres
const CURB = 23.4; // dome at the step of the crown
const INNER = 8.25; // low roof against the louvres
const FOOT = -15.7;
/** Quarter outlines [x, z] of the mapped dome and crown, side to the esplanade first. */
const domeLong = [
  [0, 66.2],
  [12, 65.6],
  [24, 64.2],
  [39.5, 61.6],
];
const domeWide = [
  [45, 56.8],
  [50.3, 40.6],
  [53.3, 25],
  [54.6, 10],
  [54.8, 0],
];
const crownLong = [
  [0, 37.2],
  [11, 36.8],
  [18.8, 36.2],
];
const crownWide = [
  [23.3, 31.6],
  [24.2, 19.8],
  [25, 5],
  [25.1, 0],
];
/** Outer edge of the flat band round the crown; the step down to the dome. */
const bandLong = [
  [0, 41],
  [11, 40.6],
  [21.5, 39.8],
];
const bandWide = [
  [26, 35.2],
  [27.6, 20],
  [29.2, 5],
  [29.4, 0],
];
const along = (line, axis, value) => {
  const i = line.findIndex((p, k) => k && (value - line[k - 1][axis]) * (value - p[axis]) <= 1e-9);
  const [a, b] = [line[i - 1], line[i]];
  return mix(a, b, (value - a[axis]) / (b[axis] - a[axis]));
};
/** Point of an outline on one of its four sides, u running from -1 to 1 along the side. */
const sides = [
  { out: [0, 0, 1], long: true, sign: 1 },
  { out: [1, 0, 0], long: false, sign: 1 },
  { out: [0, 0, -1], long: true, sign: -1 },
  { out: [-1, 0, 0], long: false, sign: -1 },
];
function ring(side, u, long, wide) {
  const line = side.long ? long : wide;
  const axis = side.long ? 0 : 1;
  const reach = side.long ? line.at(-1)[0] : line[0][1];
  const p = along(line, axis, Math.abs(u) * reach);
  const v = Math.sign(u) || 1;
  return side.long ? [p[0] * v, p[1] * side.sign] : [p[0] * side.sign, p[1] * v];
}
/** The survey shows the dome a little narrower toward the esplanade than toward the hall. */
const taper = ([x, z], share) => [x * (1 - share * z), z];
const dome = (side, u) => taper(ring(side, u, domeLong, domeWide), 0.00065);
const crownRing = (side, u) => ring(side, u, crownLong, crownWide);
const bandRing = (side, u) => taper(ring(side, u, bandLong, bandWide), 0.0013);
const arch = (t) => CURB - (CURB - EDGE) * t ** 1.55;
const shell = (side, u, t, up = 0) => {
  const [x, z] = mix(bandRing(side, u), dome(side, u), t);
  return [x, arch(t) + up, z];
};
const tiers = {
  master: { rows: 7, panels: [10, 14], cut: 2, wave: [36, 48], rings: 6 },
  district: { rows: 4, panels: [10, 14], cut: 1, wave: [16, 22], rings: 4 },
  skyline: { rows: 3, panels: [4, 4], cut: 1, wave: [4, 6], rings: 2 },
};

function domeShell(out, tier) {
  const { rows, panels, cut } = tiers[tier];
  sides.forEach((side, s) => {
    const n = panels[side.long ? 0 : 1];
    for (let i = 0; i < n * cut; i++) {
      const [u, v] = [i, i + 1].map((k) => -1 + (2 * k) / (n * cut));
      for (let j = 0; j < rows; j++) {
        const [a, b] = [j / rows, (j + 1) / rows];
        polygon(
          out,
          'tile',
          [shell(side, u, a), shell(side, v, a), shell(side, v, b), shell(side, u, b)],
          tint(color.tile, 0.94 + 0.12 * (((i * 7 + j * 3) % 5) / 5)),
          [side.out[0], 0.8, side.out[2]],
        );
      }
    }
    if (tier !== 'skyline')
      for (let i = 1; i < n; i++) {
        const u = -1 + (2 * i) / n;
        const half = (tier === 'master' ? 0.24 : 0.3) / (side.long ? 39.5 : 56.8);
        for (let j = 0; j < rows; j++) {
          const [a, b] = [j / rows, (j + 1) / rows];
          const at = (k, t, up) => shell(side, u + k * half, t, up);
          const face = (points, toward) => polygon(out, 'metal', points, color.rib, toward);
          face(
            [at(-1, a, 0.3), at(1, a, 0.3), at(1, b, 0.3), at(-1, b, 0.3)],
            [side.out[0], 0.8, side.out[2]],
          );
          if (tier !== 'master') continue;
          for (const k of [-1, 1]) {
            const turn = side.long ? [k, 0, 0] : [0, 0, k];
            face([at(k, a, 0), at(k, b, 0), at(k, b, 0.3), at(k, a, 0.3)], turn);
          }
        }
        if (tier === 'master')
          polygon(
            out,
            'metal',
            [
              shell(side, u - half, 1, 0),
              shell(side, u + half, 1, 0),
              shell(side, u + half, 1, 0.3),
              shell(side, u - half, 1, 0.3),
            ],
            color.rib,
            side.out,
          );
      }
    // Pale strip at the corner between this side and the next
    const next = sides[(s + 1) % 4];
    const end = (S) =>
      S.long
        ? Math.sign(side.long ? next.out[0] : side.out[0])
        : Math.sign(side.long ? side.out[2] : next.out[2]);
    const away = [side.out[0] + next.out[0], 1, side.out[2] + next.out[2]];
    const [p, q] = [
      (t, up) => shell(side, end(side), t, up),
      (t, up) => shell(next, end(next), t, up),
    ];
    for (let j = 0; j < rows; j++) {
      const [a, b] = [j / rows, (j + 1) / rows];
      polygon(out, 'tile', [p(a), q(a), q(b), p(b)], tint(color.strip, 0.95 + 0.1 * (j % 2)), away);
      if (tier === 'master')
        polygon(
          out,
          'metal',
          [mix(p(b), p(a), 0.1), mix(q(b), q(a), 0.1), q(b), p(b)].map(([x, y, z]) => [
            x,
            y + 0.08,
            z,
          ]),
          color.rail,
          away,
        );
    }
    if (tier === 'master')
      for (const edge of [p, q])
        beamPath(
          out,
          'metal',
          Array.from({ length: rows + 1 }, (_, j) => edge(j / rows, 0.1)),
          0.5,
          0.5,
          color.rail,
        );
  });
}

/** Closed outline through all four sides, `steps` points a side. */
function loop(shape, steps) {
  const points = [];
  for (const side of sides) {
    const n = steps[side.long ? 0 : 1];
    // walk every side in the same turning sense
    const turn = side.long ? side.sign : -side.sign;
    for (let i = 0; i <= n; i++) points.push(shape(side, turn * (-1 + (2 * i) / n)));
  }
  return points;
}
function skirt(out, slot, points, y0, y1, rgb, grow0 = 0, grow1 = grow0) {
  const put = ([x, z], y, grow) => {
    const size = Math.hypot(x, z);
    return [x + (x / size) * grow, y, z + (z / size) * grow];
  };
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const middle = mix(p, q, 0.5);
    polygon(
      out,
      slot,
      [put(p, y0, grow0), put(q, y0, grow0), put(q, y1, grow1), put(p, y1, grow1)],
      rgb,
      y0 === y1 ? (grow1 < grow0 ? UP : DOWN) : [middle[0], 0, middle[1]],
    );
  });
}
/** Level ring between two offsets of one outline. */
function ledge(out, slot, points, y, inner, outer, rgb, up) {
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const put = ([x, z], grow) => {
      const size = Math.hypot(x, z);
      return [x + (x / size) * grow, y, z + (z / size) * grow];
    };
    polygon(
      out,
      slot,
      [put(p, inner), put(q, inner), put(q, outer), put(p, outer)],
      rgb,
      up ? UP : DOWN,
    );
  });
}

/** Ridge line of the crown from south to north; its top lies north of the middle. */
const spine = [
  [-37.2, 24.35],
  [-34, 25.2],
  [-30, 26.3],
  [-24, 27.8],
  [-18, 29.1],
  [-12, 30],
  [-6, 30.8],
  [0, 31.3],
  [6, 31.7],
  [12, 31.75],
  [18, 31.2],
  [24, 30.1],
  [28, 28.9],
  [32, 27.5],
  [35, 26.2],
  [37.2, 25.2],
];
const bandTop = (z) => 25.05 + 0.02 * Math.min(0, z);
/** The step round the crown is highest in the middle of each side and runs out at the corners. */
const bandStep = (z, u) => CURB + (bandTop(z) - CURB) * (1 - Math.abs(u) ** 3);
const breadth = [
  [0, 25.1],
  [5, 25],
  [19.8, 24.2],
  [31.6, 23.3],
  [36.2, 18.8],
  [36.8, 11],
  [37.2, 6],
];
function crownTop(x, z) {
  const low = bandTop(z) + 0.12;
  const share = Math.min(1, Math.abs(x) / read(breadth, Math.abs(z)));
  const [near, far] = [Math.abs(x) / 25.1, Math.abs(z) / 37.2].sort((a, b) => a - b);
  const corner = far ? Math.min(1, (1.18 * near) / far) ** 3 * far ** 5 : 0;
  return low + Math.max(0, read(spine, z) - low) * (1 - share ** 1.95) - 1.35 * corner;
}
function crownRoof(out, tier) {
  const { rings } = tiers[tier];
  const steps = tier === 'master' ? [6, 8] : tier === 'district' ? [3, 4] : [2, 2];
  const outer = loop(bandRing, steps);
  const base = loop(crownRing, steps);
  const n = base.length;
  const lift = ([x, z], y) => [x, y, z];
  const height = loop((side, u) => [bandStep(bandRing(side, u)[1], u)], steps);
  outer.forEach((p, i) => {
    const q = outer[(i + 1) % n];
    const [a, b] = [height[i][0], height[(i + 1) % n][0]];
    const middle = mix(p, q, 0.5);
    polygon(
      out,
      'metal',
      [lift(p, CURB - 0.25), lift(q, CURB - 0.25), lift(q, b), lift(p, a)],
      color.rail,
      [middle[0], 0, middle[1]],
    );
    const [c, d] = [base[i], base[(i + 1) % n]];
    polygon(
      out,
      'metal',
      [lift(p, a), lift(q, b), lift(d, crownTop(...d)), lift(c, crownTop(...c))],
      tint(color.strip, 0.98 + 0.06 * (i % 2)),
      UP,
    );
  });
  const at = ([x, z], s) => {
    const deep = z * s + Math.sign(z) * Math.min(Math.abs(z), 9) * (1 - s);
    return [x * s, crownTop(x * s, deep), deep];
  };
  base.forEach((p, i) => {
    const q = base[(i + 1) % n];
    for (let j = 0; j < rings; j++) {
      const [a, b] = [1 - j / rings, 1 - (j + 1) / rings];
      polygon(
        out,
        'metal',
        [at(p, a), at(q, a), at(q, b), at(p, b)],
        tint(color.crown, 0.97 + 0.06 * (i % 2)),
        UP,
      );
    }
  });
  if (tier === 'skyline') return;
  // Round roof lights: twenty staggered rows of five, a little closer toward both ends
  for (let j = 0; j < 20; j++)
    for (let k = -2; k <= 2; k++) {
      const z = -32.6 + 3.36 * j;
      const step = 8.4 - (z < 0 ? 0.5 : 1.3) * (z / 32) ** 2;
      const x = (j % 2 ? 1.4 : -2.8) + step * k;
      bubble(out, tier, [x, crownTop(x, z) - 0.15, z]);
    }
}
function bubble(out, tier, [x, y, z]) {
  const n = tier === 'master' ? 8 : 4;
  const layers =
    tier === 'master'
      ? [
          [1.2, 0],
          [0.85, 0.55],
          [0, 0.85],
        ]
      : [
          [1.25, 0],
          [0, 0.9],
        ];
  const at = ([r, h], k) => {
    const a = (k / n) * Math.PI * 2;
    return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let k = 0; k < n; k++)
      polygon(
        out,
        'metal',
        [at(layers[j], k), at(layers[j], k + 1), at(layers[j + 1], k + 1), at(layers[j + 1], k)],
        color.light,
        [Math.cos(((k + 0.5) / n) * Math.PI * 2), 1, Math.sin(((k + 0.5) / n) * Math.PI * 2)],
      );
}

function eaves(out, tier) {
  const steps = tier === 'master' ? [6, 8] : tier === 'district' ? [4, 6] : [2, 2];
  const line = loop(dome, steps);
  skirt(out, 'metal', line, 10.6, EDGE + 0.1, color.lip, 0.55);
  ledge(out, 'metal', line, EDGE + 0.1, -0.5, 0.55, color.lip, true);
  ledge(out, 'metal', line, 10.6, 0, 0.55, color.louvre, false);
  skirt(out, 'metal', line, 8.75, 10.6, color.louvre, 0);
  skirt(out, 'metal', line, tier === 'master' ? 8.1 : 7.6, 8.75, color.lip, 0.4);
  ledge(out, 'metal', line, 8.75, 0, 0.4, color.lip, true);
  if (tier !== 'master') return;
  for (let i = 0; i < 4; i++)
    skirt(out, 'metal', line, 8.97 + i * 0.4, 9.13 + i * 0.4, color.slat, 0.16);
}

// Lower building: rectangle round the dome with porticos at its corners
const [EAST, WEST, NORTH, SOUTH] = [-58.5, 57.8, 70.7, -70];
const FRONT = 78;
const BACK = -74.7;
const NEAR = 35.6; // porticos to the esplanade reach from here to the corner
const HALL = 51.2; // glazed corner halls end here
const DEEP = 50; // and here along the sides
const TAIL = -52.7; // northern end of the back porticos
/** Walkway beside the arena: level at the esplanade, two flights down to the back porticos. */
const walkway = [
  [BACK, -3.7],
  [-46.5, -3.7],
  [-42.5, -1.9],
  [-39, -1.9],
  [-34.8, 0],
];
const level = (z) => read(walkway, z);
const waveNorth = [
  [0, 7.35],
  [24.5, 4.85],
  [36, 7.6],
];
const waveSide = [
  [TAIL, 4],
  [-45, 2.95],
  [-3.5, 6.9],
  [27.5, 4.7],
  [47, 7.6],
];
/** Edge of the low roof on every side: [x, y, z] and the place on the dome above it. */
function edges(side, tier) {
  const n = tiers[tier].wave[side.long ? 0 : 1];
  const span = (from, to) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
  if (side.long && side.sign > 0)
    return [
      { p: [-HALL, 7.6, NORTH], u: -1 },
      ...span(-NEAR, NEAR).map((x, i) => ({
        p: [x, read(waveNorth, Math.abs(x), true), NORTH],
        u: x / 39.5,
        open: i < n,
      })),
      { p: [HALL, 7.6, NORTH], u: 1 },
    ];
  if (side.long)
    return [
      { p: [EAST, 3.95, SOUTH], u: -1 },
      ...(tier === 'master' ? [-39.5, -32, -24, -16, -8, 0, 8, 16, 24, 32, 39.5] : [-39.5, 0, 39.5]).map(
        (x) => ({ p: [x, 3.95, SOUTH], u: x / 39.5 }),
      ),
      { p: [WEST, 3.95, SOUTH], u: 1 },
    ];
  const x = side.sign > 0 ? WEST : EAST;
  return [
    { p: [x, 3.95, SOUTH], u: -1 },
    ...span(TAIL, DEEP).map((z, i) => ({
      p: [x, read(waveSide, z, true), z],
      u: z / 56.8,
      open: i < n,
    })),
    { p: [side.sign * HALL, 8.05, DEEP], u: DEEP / 56.8 },
    { p: [side.sign * HALL, 7.6, NORTH], u: 1 },
  ];
}
function lowRoof(out, tier) {
  sides.forEach((side) => {
    const line = edges(side, tier);
    const inner = ({ u }) => {
      const [x, z] = dome(side, u);
      return [x, INNER, z];
    };
    const face = (slot, points, rgb) => polygon(out, slot, points, rgb, side.out);
    line.slice(0, -1).forEach((a, i) => {
      const b = line[i + 1];
      const shade = tier === 'master' ? 0.92 + 0.13 * (i % 2) : 1;
      const turned = !side.long && a.p[0] !== b.p[0];
      if (!turned)
        polygon(out, 'metal', [a.p, b.p, inner(b), inner(a)], tint(color.wave, shade), UP);
      // Edge of the roof, mesh front and the dark gates below it
      const down = ({ p }, y, back = 0) => [
        p[0] - side.out[0] * back,
        y,
        p[2] - side.out[2] * back,
      ];
      const lip = (low) => [
        down(a, low(a)),
        down(b, low(b)),
        down(b, b.p[1]),
        down(a, a.p[1]),
      ];
      if (!a.open) {
        // step down to the flat roofs of the porticos
        const low = a.p[2] < TAIL ? 3.3 : 7.1;
        polygon(
          out,
          'metal',
          lip(() => low),
          color.lip,
          turned ? [0, 0, 1] : side.out,
        );
        return;
      }
      face(
        'metal',
        lip((q) => q.p[1] - 0.4),
        color.lip,
      );
      const [ya, yb] = [a, b].map((q) => q.p[1] - 0.4);
      const floor = [a, b].map((q) => level(side.long ? 0 : q.p[2]));
      const low = side.long || (a.p[2] + b.p[2]) / 2 > -34.8;
      const [ma, mb] = floor.map((y) => (low ? y + 2.9 : y - 0.02));
      face(
        'metal',
        [down(a, ma, 0.3), down(b, mb, 0.3), down(b, yb, 0.3), down(a, ya, 0.3)],
        tint(color.mesh, 0.95 + 0.1 * (i % 2)),
      );
      polygon(
        out,
        'metal',
        [down(a, ya), down(b, yb), down(b, yb, 0.3), down(a, ya, 0.3)],
        color.mesh,
        DOWN,
      );
      if (!low) return;
      if (tier !== 'skyline')
        polygon(
          out,
          'metal',
          [down(a, ma, 0.3), down(b, mb, 0.3), down(b, mb, 2.6), down(a, ma, 2.6)],
          color.dark,
          DOWN,
        );
      const n = tiers[tier].wave[side.long ? 0 : 1];
      const gate =
        tier === 'master' &&
        side.long &&
        ((i > 2 && i < 9) || (i > n - 8 && i < n - 1) || Math.abs(i - n / 2 + 0.5) < 2);
      const wide = Math.floor(i / 3) % 2;
      face(
        gate ? 'metal' : 'glass',
        [
          down(a, floor[0] - 0.05, 2.6),
          down(b, floor[1] - 0.05, 2.6),
          down(b, mb, 2.6),
          down(a, ma, 2.6),
        ],
        gate ? color.door : tint(color.glass, wide ? 0.6 : 1),
      );
      // Ends of the recess in front of the gates
      if (tier === 'skyline') return;
      for (const [q, y, next, turn] of [
        [a, floor[0], line[i - 1], 1],
        [b, floor[1], line[i + 2], -1],
      ]) {
        const starts = side.long || turn < 0 ? !next.open && !(turn < 0 && b.open) : false;
        const slope = !side.long && turn > 0 && (next.p[2] + a.p[2]) / 2 <= -34.8;
        if (!starts && !slope) continue;
        const close = (near, far, low, high) =>
          polygon(
            out,
            'metal',
            [down(q, low, near), down(q, low, far), down(q, high, far), down(q, high, near)],
            color.mesh,
            side.long ? [turn, 0, 0] : [0, 0, turn],
          );
        close(0.3, 2.6, y - 0.05, y + 2.95);
        if (side.long) close(-0.02, 0.3, y - 0.05, q.p[1] - 0.4);
      }
    });
    if (tier !== 'master') return;
    // Joints of the mesh and the posts between the gates
    const open = line.filter((q) => q.open);
    const [ox, , oz] = side.out;
    const post = ({ p: [x, y, z] }, back, w, y0, y1, rgb) =>
      box(
        out,
        'metal',
        [x - ox * back - (oz ? w : 0.05), y0, z - oz * back - (ox ? w : 0.05)],
        [x - ox * back + (oz ? w : 0.05), y1, z - oz * back + (ox ? w : 0.05)],
        rgb,
      );
    open.forEach((q, i) => {
      const y = level(side.long ? 0 : q.p[2]);
      const low = side.long || q.p[2] > -34.8;
      if (i % 2 === 0 && i) post(q, 0.24, 0.06, y + (low ? 2.9 : 0), q.p[1] - 0.42, color.seam);
      if (low && i % 3 === 0) post(q, 2.45, 0.3, y - 0.05, y + 2.9, color.dark);
      else if (low && Math.floor(i / 3) % 2 === 0)
        post(q, 2.5, 0.07, y - 0.05, y + 2.9, color.door);
    });
  });
  // Metal roof between the corner of the eaves and the corner of the rectangle
  const [front, west, rear, east] = sides;
  for (const [x, y, z, a, b] of [
    [HALL, 7.6, NORTH, dome(front, 1), dome(west, 1)],
    [WEST, 3.95, SOUTH, dome(rear, 1), dome(west, -1)],
    [EAST, 3.95, SOUTH, dome(rear, -1), dome(east, -1)],
    [-HALL, 7.6, NORTH, dome(front, -1), dome(east, 1)],
  ])
    polygon(
      out,
      'metal',
      [
        [a[0], INNER, a[1]],
        [x, y, z],
        [b[0], INNER, b[1]],
      ],
      color.wave,
      UP,
    );
}

const strokes = {
  P: ['0,0 0,1', '0,1 .8,1', '.8,1 .8,.5', '.8,.5 0,.5'],
  A: ['0,0 .4,1', '.4,1 .8,0', '.15,.35 .65,.35'],
  L: ['0,0 0,1', '0,0 .7,0'],
  U: ['0,1 0,0', '0,0 .8,0', '.8,0 .8,1'],
  S: ['0,0 .7,0', '.7,0 .7,.5', '.7,.5 0,.5', '0,.5 0,1', '0,1 .7,1'],
  N: ['0,0 0,1', '0,1 .8,0', '.8,0 .8,1'],
  T: ['.4,0 .4,1', '0,1 .8,1'],
  J: ['0,.2 .2,0', '.2,0 .6,0', '.6,0 .6,1'],
  O: ['0,0 .8,0', '.8,0 .8,1', '.8,1 0,1', '0,1 0,0'],
  R: ['0,0 0,1', '0,1 .8,1', '.8,1 .8,.5', '.8,.5 0,.5', '.3,.5 .8,0'],
  D: ['0,0 0,1', '0,1 .5,1', '.5,1 .8,.7', '.8,.7 .8,.3', '.8,.3 .5,0', '.5,0 0,0'],
  I: ['.2,0 .2,1'],
};
/** One word on the beam to the esplanade, read from the north (screen right is +X). */
function word(out, text, middle, room, z) {
  const pitch = Math.min(0.68, room / text.length);
  const size = pitch * 0.92;
  [...text].forEach((letter, i) => {
    for (const stroke of strokes[letter] ?? []) {
      const [a, b] = stroke.split(' ').map((p) => p.split(',').map(Number));
      const at = ([u, v]) => [
        middle - (text.length * pitch) / 2 + i * pitch + u * size * 0.8,
        6.7 + (v - 0.5) * size,
      ];
      const [p, q] = [at(a), at(b)];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n = [((q[1] - p[1]) / l) * 0.055, (-(q[0] - p[0]) / l) * 0.055];
      polygon(
        out,
        'metal',
        [
          [p[0] + n[0], p[1] + n[1], z],
          [q[0] + n[0], q[1] + n[1], z],
          [q[0] - n[0], q[1] - n[1], z],
          [p[0] - n[0], p[1] - n[1], z],
        ],
        color.letters,
        [0, 0, 1],
      );
    }
  });
}

const flat = (out, slot, x0, x1, z0, z1, y, rgb, up = true) =>
  polygon(
    out,
    slot,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    rgb,
    up ? UP : DOWN,
  );
/** Upright piece between two plan points; heights are [bottom, top] at each of them. */
const upright = (out, slot, p, q, [y0, y1], rgb, toward, [w0, w1] = [y0, y1]) =>
  polygon(
    out,
    slot,
    [
      [p[0], y0, p[1]],
      [q[0], w0, q[1]],
      [q[0], w1, q[1]],
      [p[0], y1, p[1]],
    ],
    rgb,
    toward,
  );

/** Stone porticos: two toward the esplanade, two lower ones at the back corners. */
function porticos(out, tier) {
  for (const north of [true, false])
    for (const west of [true, false]) {
      const edge = west ? WEST : EAST;
      const s = west ? -1 : 1; // inward along x
      const t = north ? -1 : 1; // inward along z
      const base = north ? 0 : -3.7;
      const top = base + 7.2;
      const outer = north ? FRONT : BACK;
      const deep = north ? DEEP : TAIL;
      const near = -s * (north ? NEAR : 50.7);
      const side = -s * HALL;
      const back = north ? NORTH : SOUTH;
      const size = 1.1;
      const lo = (a, b) => Math.min(a, b);
      const hi = (a, b) => Math.max(a, b);
      const block = (slot, x0, x1, y0, y1, z0, z1, rgb) =>
        box(out, slot, [lo(x0, x1), y0, lo(z0, z1)], [hi(x0, x1), y1, hi(z0, z1)], rgb);
      // Beams, flat roof and ceiling
      const beam = top - 1;
      block('stone', edge, edge + s * size, beam, top, outer, deep, color.stone);
      block('stone', edge + s * size, near, beam, top, outer, outer + t * size, color.stone);
      block('stone', near, near - s * size, beam, top, outer + t * size, back, color.stone);
      const roof = (x0, x1, z0, z1) =>
        flat(out, 'metal', lo(x0, x1), hi(x0, x1), lo(z0, z1), hi(z0, z1), top - 0.05, color.wave);
      roof(edge + s * size, near - s * size, outer + t * size, back);
      if (north) roof(edge + s * size, side, back, deep);
      const ceiling = (x0, x1, z0, z1) =>
        flat(
          out,
          'stone',
          lo(x0, x1),
          hi(x0, x1),
          lo(z0, z1),
          hi(z0, z1),
          top - 0.7,
          tint(color.stone, 0.75),
          false,
        );
      if (tier !== 'skyline') {
        ceiling(edge + s * size, near - s * size, outer + t * size, back);
        ceiling(edge + s * size, side, back, deep);
      }
      const high = top - 0.7;
      const pane = (p, q, toward) =>
        upright(out, 'glass', p, q, [base - 0.05, high], color.glass, toward);
      // Glazed corner hall behind the columns
      pane([side, back], [side, deep], [-s, 0, 0]);
      if (north) pane([side, back], [near, back], [0, 0, 1]);
      // Return wall where the mesh front begins
      upright(
        out,
        'metal',
        [edge + s * 0.3, deep],
        [side, deep],
        [base - 0.05, high],
        color.mesh,
        [0, 0, -t],
      );
      if (tier === 'skyline') continue;
      const bays = north ? 4 : 3;
      const spots = [];
      for (let i = 0; i <= bays; i++)
        spots.push([
          edge + (s * size) / 2,
          outer + (t * size) / 2 + ((deep - outer - t * size) * i) / bays,
        ]);
      const fronts = north ? 3 : 1;
      for (let i = 1; i <= fronts; i++)
        spots.push([
          edge + (s * size) / 2 + ((near - edge - s * size) * i) / fronts,
          outer + (t * size) / 2,
        ]);
      for (const [x, z] of spots)
        block(
          'stone',
          x - size / 2,
          x + size / 2,
          base - 0.05,
          beam,
          z - size / 2,
          z + size / 2,
          color.stone,
        );
      if (tier !== 'master') continue;
      const disc = (x, y, z, along) => {
        const points = Array.from({ length: 8 }, (_, k) => {
          const a = ((k + 0.5) / 8) * Math.PI * 2;
          const [u, v] = [0.33 * Math.cos(a), 0.33 * Math.sin(a)];
          return along ? [x + u, y + v, z] : [x, y + v, z + u];
        });
        polygon(out, 'metal', points, color.disc, along ? [0, 0, -t] : [-s, 0, 0]);
      };
      spots.forEach(([x, z], i) => {
        for (const y of [base + 3.4, top - 0.5]) {
          if (i <= bays) disc(edge - s * 0.04, y, z, false);
          if (i === 0 || i > bays) disc(x, y, outer - t * 0.04, true);
        }
      });
      // The beam carries one more disc over the middle of each bay
      for (let i = 0; i < bays; i++)
        disc(edge - s * 0.04, top - 0.5, (spots[i][1] + spots[i + 1][1]) / 2, false);
      if (north) {
        const posts = [spots[0], ...spots.slice(bays + 1)].map(([x]) => x).sort((a, b) => a - b);
        const bay = posts[2] - posts[1];
        for (let i = 0; i < 3; i++)
          disc((posts[i] + posts[i + 1]) / 2, top - 0.5, outer - t * 0.04, true);
        const room = bay / 2 - 0.9;
        word(out, 'PALAU', posts[1] + bay * 0.25, room, outer + 0.05);
        word(out, 'SANT', posts[1] + bay * 0.75, room, outer + 0.05);
        word(out, 'JORDI', posts[2] + bay * 0.25, room, outer + 0.05);
      }
      // Pale gates, transom and posts of the glazing
      const gate = [base - 0.05, base + 2.5];
      upright(
        out,
        'metal',
        [side - s * 0.05, north ? back + 0.05 : back],
        [side - s * 0.05, deep],
        gate,
        color.door,
        [-s, 0, 0],
      );
      block('metal', side - s * 0.09, side + s * 0.02, base + 2.5, base + 2.9, back, deep, color.lip);
      for (let i = 1; i < 6; i++) {
        const z = back + ((deep - back) * i) / 6;
        block('metal', side - s * 0.12, side, base, high, z - 0.12, z + 0.12, color.post);
      }
      if (!north) continue;
      upright(
        out,
        'metal',
        [side - s * 0.05, back + 0.05],
        [near, back + 0.05],
        gate,
        color.door,
        [0, 0, 1],
      );
      block('metal', side, near, base + 2.5, base + 2.9, back - 0.02, back + 0.09, color.lip);
      for (let i = 1; i < 5; i++) {
        const x = side + ((near - side) * i) / 5;
        block('metal', x - 0.12, x + 0.12, base, high, back, back + 0.12, color.post);
      }
    }
}

/** Top of the stone terrace on both sides of the arena and of the stairs beside the training hall. */
const terrace = [
  [-125.5, -14.6],
  [-121.5, -12.6],
  [-118, -12.6],
  [-114, -10.8],
  [-99.5, -10.8],
  [-95.5, -9],
  [-93, -9],
  [-89, -7.2],
  [-85.5, -7.2],
  [-82, -5.5],
  [-79, -5.5],
  [-74.9, -3.7],
  ...walkway.slice(1),
  [FRONT, 0],
];
const [EASTWALL, WESTWALL] = [-61.9, 61.8];
const NOTCH = [-66.5, -61.8]; // gate of the yard road under the terrace
function podium(out, tier) {
  for (const s of [1, -1]) {
    const wall = s > 0 ? WESTWALL : EASTWALL;
    const toward = [s, 0, 0];
    const inner = (z) => (z < -87.7 ? 50.4 : z < -74.8 ? 50.7 : z < TAIL || z > DEEP ? 50.9 : 55.1);
    const put = (slot, off, za, zb, ya, yb, rgb, face = toward) =>
      upright(out, slot, [wall + s * off, za], [wall + s * off, zb], ya, rgb, face, yb);
    for (let i = 0; i + 1 < terrace.length; i++) {
      const [[za, ya], [zb, yb]] = [terrace[i], terrace[i + 1]];
      // Paving, with steps in the flights
      const cuts = [za, zb, ...[-87.7, -74.8, TAIL, DEEP].filter((z) => z > za && z < zb)];
      cuts.sort((a, b) => a - b);
      if (ya === yb)
        for (let k = 0; k + 1 < cuts.length; k++) {
          const x = s * inner((cuts[k] + cuts[k + 1]) / 2);
          flat(out, 'plinth', Math.min(x, wall), Math.max(x, wall), cuts[k], cuts[k + 1], ya, color.paving);
        }
      else if (tier === 'master') {
        const n = 6;
        for (let k = 0; k < n; k++) {
          const [z0, z1] = [k, k + 1].map((j) => za + ((zb - za) * j) / n);
          const [y0, y1] = [k, k + 1].map((j) => ya + ((yb - ya) * j) / n);
          const x = s * inner((z0 + z1) / 2);
          flat(out, 'plinth', Math.min(x, wall), Math.max(x, wall), z0, z1, y1, color.paving);
          upright(out, 'plinth', [x, z0], [wall, z0], [y0, y1], tint(color.paving, 0.8), [0, 0, -1]);
        }
      } else {
        const x = s * inner((za + zb) / 2);
        polygon(
          out,
          'plinth',
          [
            [x, ya, za],
            [wall, ya, za],
            [wall, yb, zb],
            [x, yb, zb],
          ],
          color.paving,
          UP,
        );
      }
      // Wall below in bays, its cornice and the pierced parapet
      const parts = tier === 'master' ? Math.max(1, Math.round((zb - za) / 8)) : 1;
      for (let k = 0; k < parts; k++) {
        const [z0, z1] = [k, k + 1].map((j) => za + ((zb - za) * j) / parts);
        const [y0, y1] = [z0, z1].map((z) => read(terrace, z));
        put('plinth', 0, z0, z1, [FOOT, y0], [FOOT, y1], tint(color.base, 0.97 + 0.05 * (k % 2)));
        if (tier === 'skyline') continue;
        const rail = (off, a, b, rgb, face) =>
          put('plinth', off, z0, z1, [y0 + a, y0 + b], [y1 + a, y1 + b], rgb, face);
        if (tier === 'master') {
          rail(0, 0, 0.22, color.base);
          rail(-0.03, 0.22, 0.85, color.lattice);
          rail(0, 0.85, 1.1, color.base);
          rail(0.22, -1.15, -0.85, color.base);
          const ends = (y, rgb, d0, d1, up) =>
            polygon(
              out,
              'plinth',
              [
                [wall + s * d0, y0 + y, z0],
                [wall + s * d1, y0 + y, z0],
                [wall + s * d1, y1 + y, z1],
                [wall + s * d0, y1 + y, z1],
              ],
              rgb,
              up ? UP : DOWN,
            );
          ends(-0.85, color.base, 0, 0.22, true);
          ends(-1.15, tint(color.base, 0.7), 0, 0.22, false);
        } else rail(0, 0, 1.1, tint(color.lattice, 1.05));
        rail(-0.3, -0.02, 1.1, tint(color.lattice, 1.05), [-s, 0, 0]);
        polygon(
          out,
          'plinth',
          [
            [wall - s * 0.3, y0 + 1.1, z0],
            [wall, y0 + 1.1, z0],
            [wall, y1 + 1.1, z1],
            [wall - s * 0.3, y1 + 1.1, z1],
          ],
          color.base,
          UP,
        );
      }
    }
    if (tier === 'skyline') continue;
    // Both ends of the parapet
    for (const [z, face] of [
      [terrace[0][0], -1],
      [FRONT, 1],
    ]) {
      const y = read(terrace, z);
      upright(
        out,
        'plinth',
        [wall - s * 0.3, z],
        [wall, z],
        [y - 0.02, y + 1.1],
        color.base,
        [0, 0, face],
      );
    }
    // Windows and gates of the rooms under the terrace
    const hole = (z, w, y0, y1, frame) => {
      if (frame && tier === 'master')
        put('stone', 0.05, z - w / 2 - 0.35, z + w / 2 + 0.35, [y0, y1 + 0.35], undefined, color.white);
      put('glass', 0.1, z - w / 2, z + w / 2, [y0, y1], undefined, color.dark);
    };
    for (let z = -30.5; z < 50; z += 4) hole(z, 0.95, -3.1, -1.95);
    for (let z = -28.5; z < 50; z += 8) hole(z, 1.6, -6.9, -4.6, true);
    for (let z = -72.5; z < -48; z += 4) hole(z, 0.95, -6.9, -5.6);
    for (const z of [-57, -49, -41]) hole(z, 1.6, -12.4, -10.1, true);
    hole((NOTCH[0] + NOTCH[1]) / 2, NOTCH[1] - NOTCH[0], FOOT, -9.8, true);
    hole(-88, 4.2, FOOT, -11.6, true);
    if (s < 0) for (const z of [57.5, 63, 68.5]) hole(z, 4.7, -6.9, -2.6);
  }
  // Ends of the terrace and the strip before the front gates
  const close = (x0, x1, z, y, face) =>
    upright(out, 'plinth', [x0, z], [x1, z], [FOOT, y], color.base, [0, 0, face]);
  close(NEAR - 0.3, WESTWALL, FRONT, 0, 1);
  close(EASTWALL, -NEAR + 0.3, FRONT, 0, 1);
  close(-NEAR, NEAR, NORTH, 0, 1);
  for (const s of [1, -1]) {
    upright(
      out,
      'plinth',
      [s * (NEAR - 0.3), NORTH],
      [s * (NEAR - 0.3), FRONT],
      [FOOT, 0],
      color.base,
      [-s, 0, 0],
    );
    flat(
      out,
      'plinth',
      s > 0 ? NEAR - 0.3 : -51,
      s > 0 ? 51 : 0.3 - NEAR,
      NORTH - 0.1,
      FRONT,
      0,
      color.paving,
    );
  }
  flat(out, 'plinth', -NEAR, NEAR, NORTH - 3, NORTH, -0.02, color.paving);
}

/** Court between arena and hall: two sunken yards, a walk along the hall and the link in the middle. */
const PIT = -14.5;
function court(out, tier) {
  const [e, w] = [-50.9, 50.7];
  const wall = (p, q, y0, y1, rgb, toward) =>
    upright(out, 'plinth', p, q, [y0, y1], rgb, toward);
  // Back wall of the arena
  const bays = tier === 'master' ? 12 : 1;
  for (let i = 0; i < bays; i++) {
    const [a, b] = [i, i + 1].map((k) => -HALL + (2 * HALL * k) / bays);
    upright(out, 'metal', [a, SOUTH + 0.3], [b, SOUTH + 0.3], [0, 3.6], tint(color.mesh, 0.95 + 0.1 * (i % 2)), [0, 0, -1]);
    wall([a, SOUTH], [b, SOUTH], PIT - 0.1, 0, tint(color.white, 0.94 + 0.05 * (i % 2)), [0, 0, -1]);
  }
  flat(out, 'plinth', -HALL, HALL, SOUTH, SOUTH + 0.3, 0, color.white);
  const pits = [
    [-46.5, -18.3],
    [20.3, 47.5],
  ];
  const [z0, z1] = [-83.8, SOUTH];
  for (const [x0, x1] of pits) {
    flat(out, 'plinth', x0, x1, z0, z1, PIT, color.yard);
    wall([x0, z0], [x1, z0], PIT, -3.7, color.white, [0, 0, 1]);
    wall([x0, z0], [x0, z1], PIT, -3.7, color.white, [1, 0, 0]);
    wall([x1, z0], [x1, z1], PIT, -3.7, color.white, [-1, 0, 0]);
    if (tier !== 'skyline')
      for (const share of [0.3, 0.7]) {
        const x = x0 + (x1 - x0) * share;
        upright(out, 'glass', [x - 2, z1 - 0.06], [x + 2, z1 - 0.06], [PIT, PIT + 4.2], color.dark, [0, 0, -1]);
      }
  }
  const walk = (x0, x1, a, b) => flat(out, 'plinth', x0, x1, a, b, -3.7, color.paving);
  walk(e, pits[0][0], z0, z1);
  walk(pits[1][1], w, z0, z1);
  walk(e, w, -87.75, z0);
  // Walk against the stairs beside it
  for (const [x, s] of [
    [e, -1],
    [w, 1],
  ])
    wall([x, -87.7], [x, -74.8], -7.4, -3.7, color.white, [s, 0, 0]);
  const [l, r] = [pits[0][1], pits[1][0]];
  if (tier === 'skyline') walk(l, r, z0, z1);
  else {
    // Sunken middle of the link
    const [a, b] = [-82.5, -73];
    walk(l, -6, z0, z1);
    walk(6, r, z0, z1);
    walk(-6, 6, z0, a);
    walk(-6, 6, b, z1);
    flat(out, 'plinth', -6, 6, a, b, -5.6, color.yard);
    wall([-6, a], [-6, b], -5.6, -3.7, color.white, [1, 0, 0]);
    wall([6, a], [6, b], -5.6, -3.7, color.white, [-1, 0, 0]);
    wall([-6, a], [6, a], -5.6, -3.7, color.white, [0, 0, 1]);
    wall([-6, b], [6, b], -5.6, -3.7, color.white, [0, 0, -1]);
  }
  // White frames over the link
  if (tier !== 'skyline') {
    const xs = tier === 'master' ? [l + 0.3, -12.3, -6.4, 6.4, 13.4, r - 0.3] : [l + 0.3, r - 0.3];
    for (const x of xs) {
      box(out, 'stone', [x - 0.25, -0.6, -87], [x + 0.25, -0.1, z1 - 0.1], color.white);
      for (const z of [-86.6, -78, z1 - 0.6])
        box(out, 'stone', [x - 0.2, -3.75, z - 0.2], [x + 0.2, -0.6, z + 0.2], color.white);
    }
    for (const z of tier === 'master' ? [-86.6, -82.3, -78, -74.3] : [-86.6, -78])
      for (const [x0, x1] of [
        [l + 0.3, -6.4],
        [6.4, r - 0.3],
      ])
        box(out, 'stone', [x0, -0.65, z - 0.2], [x1, -0.16, z + 0.2], color.white);
  }
  // Cooling units under the frames and the folded sheet roof over the sunken middle
  if (tier === 'master')
    for (const x of [-13.2, -9.6, 8.5, 12.2]) {
      box(out, 'metal', [x - 1.2, -3.75, -82], [x + 1.2, -1.1, -75.6], color.white);
      for (const z of [-80.4, -77.2])
        polygon(
          out,
          'metal',
          Array.from({ length: 8 }, (_, k) => {
            const a = ((k + 0.5) / 8) * Math.PI * 2;
            return [x + 0.95 * Math.cos(a), -1.06, z + 0.95 * Math.sin(a)];
          }),
          color.fan,
          UP,
        );
    }
  if (tier !== 'skyline') {
    const fold = [
      [-4.4, -4.9, -80.2],
      [3.8, -4.9, -76.4],
    ];
    polygon(out, 'metal', [...fold, [4.8, -5.5, -79.2], [-4, -5.5, -82.3]], color.sheet, UP);
    polygon(out, 'metal', [...fold, [2, -5.5, -74.4], [-4.4, -5.5, -77]], color.shade, UP);
  }
  // Plant block with its slender flue at the back of the arena
  box(out, 'stone', [-7, -3.75, -71.4], [7, 10.8, -63.6], color.cream);
  box(out, 'stone', [-3, -5.65, -72.4], [1.2, 14.4, -67.4], color.cream);
  if (tier !== 'skyline') box(out, 'metal', [-2.6, 14.35, -71.6], [-1.6, 24.5, -70.6], color.flue);
}

/** Training hall: low roof level with the esplanade, white walls over a stone base. */
function hall(out, tier) {
  const [e, w, s, n] = [-51.2, 50.7, -125.1, -87.7];
  const [eave, ridge, middle] = [0.6, 1, -106.4];
  const [base, band] = [-10.4, -3.1];
  const corners = [
    [w, n],
    [e, n],
    [e, s],
    [w, s],
  ];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4];
    const face = [p[1] === q[1] ? 0 : Math.sign(p[0]), 0, p[1] === q[1] ? (p[1] === n ? 1 : -1) : 0];
    const out3 = (off) => [p, q].map(([x, z]) => [x + face[0] * off, z + face[2] * off]);
    const parts = tier === 'master' ? Math.round(apart(p, q) / 8.4) : 1;
    for (let k = 0; k < parts; k++) {
      const piece = (slot, off, y0, y1, rgb) => {
        const [a, b] = out3(off);
        upright(out, slot, mix(a, b, k / parts), mix(a, b, (k + 1) / parts), [y0, y1], rgb, face);
      };
      const shade = 0.96 + 0.06 * (k % 2);
      piece('plinth', 0, FOOT, base, tint(color.base, shade));
      piece('stone', 0, base, band, tint(color.white, shade));
      piece('metal', 0, band, 0.2, tint(color.band, shade));
      if (tier !== 'master') continue;
      for (const y of [-2.3, -1.5, -0.7]) piece('metal', 0.04, y, y + 0.1, color.white);
    }
    const [a, b] = out3(0.12);
    upright(out, 'metal', a, b, [0.2, eave], color.edge, face);
  });
  const ends = [e - 0.12, w + 0.12];
  for (const [z, up] of [
    [s - 0.12, 1],
    [n + 0.12, -1],
  ])
    polygon(
      out,
      'metal',
      [
        [ends[0], eave, z],
        [ends[1], eave, z],
        [ends[1], ridge, middle],
        [ends[0], ridge, middle],
      ],
      tint(color.roof, up > 0 ? 1 : 0.97),
      UP,
    );
  // Pale metal strip over the middle of the roof
  if (tier !== 'skyline')
    for (const z of [s - 0.12, n + 0.12])
      polygon(
        out,
        'metal',
        [
          [-0.35, eave + 0.05, z],
          [0.35, eave + 0.05, z],
          [0.35, ridge + 0.05, middle],
          [-0.35, ridge + 0.05, middle],
        ],
        color.white,
        UP,
      );
  for (const [x, f] of [
    [ends[0], -1],
    [ends[1], 1],
  ])
    polygon(
      out,
      'metal',
      [
        [x, eave, s - 0.12],
        [x, eave, n + 0.12],
        [x, ridge, middle],
      ],
      color.edge,
      [f, 0, 0],
    );
  if (tier === 'skyline') return;
  // Windows of the long band and the doors to the stairs
  for (const [x, f] of [
    [e, -1],
    [w, 1],
  ]) {
    const hole = (za, zb, y0, y1, rgb) =>
      upright(out, 'glass', [x + f * 0.08, za], [x + f * 0.08, zb], [y0, y1], rgb, [f, 0, 0]);
    hole(-109.2, -105.8, -2.9, -0.5, color.dark);
    hole(-105.2, -101.8, -2.9, -0.5, color.dark);
    hole(-107.4, -104.2, -10.85, -8.4, color.dark);
    for (const z of [-95, -92.4, -89.8]) hole(z - 1.1, z + 1.1, -2.9, -0.5, color.pale);
  }
  const south = (x, w2, y0, y1, slot = 'glass', rgb = color.dark) =>
    upright(out, slot, [x - w2, s - 0.08], [x + w2, s - 0.08], [y0, y1], rgb, [0, 0, -1]);
  south(-0.9, 0.6, -3.05, -1.2);
  south(0.9, 0.6, -3.05, -1.2);
  // Gates to the yard: an estimate, trees hide the foot of this wall in every open photograph
  for (const x of [-33, -26, 27, 34]) south(x, 2, FOOT, -10.9);
}

function build(out, tier) {
  domeShell(out, tier);
  crownRoof(out, tier);
  eaves(out, tier);
  lowRoof(out, tier);
  porticos(out, tier);
  podium(out, tier);
  court(out, tier);
  hall(out, tier);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
