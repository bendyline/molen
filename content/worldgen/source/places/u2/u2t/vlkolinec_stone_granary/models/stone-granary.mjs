import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

const color = palette({
  rubble: 'a29fa0',
  lighter: 'afaaa6',
  weathered: '868488',
  low: '8f8b86',
  ashlar: 'bbb2a0',
  plaster: 'dfd1b6',
  ancientWood: '4e4c49',
  grayBoard: '666158',
  shake: '77726c',
  shakeLight: '898177',
  roofDark: '534d49',
  door: '3a3431',
  shutter: '252527',
  metal: '4c4843',
  red: 'a45850',
  leaf: '69764b',
});
export const surfaces = {
  masonry: surface('wall', 'stone_limestone_weathered', 0.98),
  terrace: surface('foundation', 'stone_limestone_weathered', 0.98),
  lime: surface('trim', 'plaster_lime', 0.96),
  roof: surface('roof', 'wood_plain', 0.97),
  boards: surface('wall', 'wood_vertical', 0.96),
  wood: surface('trim', 'wood_plain', 0.9),
  iron: surface('trim', 'metal_bronze_cast', 0.86, 0.4),
};
const [length, width] = site.dimensions.map((n) => n / 2);
const eaves = 3.51,
  ridge = 6.5,
  woodLine = 4.97;
const rotate = ([x, y, z]) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const point = ([x, y, z]) => rotate([x, y + site.floor, z]);
const draw = (out, slot, p, n, c) => face(out, slot, p.map(point), rotate(n), c);
const bar = (out, slot, a, b, w, d, c) => beam(out, slot, point(a), point(b), w, d, c);
const rect = (l, r, n, s, y) => [
  [l, y, s],
  [r, y, s],
  [r, y, n],
  [l, y, n],
];
const block = (out, slot, l, r, n, s, y, Y, c) =>
  loft(
    out,
    slot,
    [rect(l, r, n, s, y), rect(l, r, n, s, Y)].map((p) => p.map(point)),
    c,
  );
const forward = [-1, 0, 0];
const front = (out, slot, y, Y, z, Z, offset, c) =>
  draw(
    out,
    slot,
    [
      [-length - offset, y, z],
      [-length - offset, y, Z],
      [-length - offset, Y, Z],
      [-length - offset, Y, z],
    ],
    forward,
    c,
  );

function recess(out, tier, { center, half, low, spring, rise, depth, tint, frame }) {
  const l = center - half,
    r = center + half;
  const segments = rise > 0 ? [4, 7, 10, 14][tier] : 1;
  const crown = Array.from({ length: segments + 1 }, (_, i) => {
    const z = mix(l, r, i / segments);
    return [z, spring + rise * Math.sqrt(Math.max(0, 1 - Math.pow((z - center) / half, 2)))];
  });
  const curve = [[l, low], [r, low], ...crown.toReversed()];
  const inset = (p, x) => [-length + x, p[1], p[0]];
  draw(
    out,
    'wood',
    curve.map((p) => inset(p, depth)),
    forward,
    tint,
  );
  for (let i = 0; i < curve.length; i++) {
    const a = curve[i],
      b = curve[(i + 1) % curve.length];
    const target = [0, b[0] - a[0], a[1] - b[1]];
    draw(
      out,
      'masonry',
      [inset(a, 0), inset(b, 0), inset(b, depth), inset(a, depth)],
      target,
      color.weathered,
    );
  }
  if (frame) {
    front(out, 'lime', low - 0.06, spring, l - 0.126, l + 0.037, 0.034, color.plaster);
    front(out, 'lime', low - 0.06, spring, r - 0.038, r + 0.13, 0.034, color.plaster);
    for (let i = 1; i < crown.length; i++) {
      const [z, y] = crown[i - 1],
        [Z, Y] = crown[i];
      draw(
        out,
        'lime',
        [
          [-length - 0.035, y - 0.018, z],
          [-length - 0.035, Y - 0.018, Z],
          [-length - 0.035, Y + 0.128, Z + 0.017],
          [-length - 0.035, y + 0.128, z - 0.017],
        ],
        forward,
        color.plaster,
      );
    }
    if (low > 0.2)
      front(out, 'lime', low - 0.115, low + 0.007, l - 0.127, r + 0.128, 0.04, color.ashlar);
  }
  return crown;
}

function building(out, tier) {
  const footprint = rect(-length, length, -width, width, 0);
  const order = [3, 2, 1, 0];
  const ground = footprint.map(([x, , z], i) => rotate([x, site.foundationBottom[order[i]], z]));
  loft(
    out,
    'terrace',
    [ground, footprint.map((world) => point([world[0], 0.023, world[2]]))],
    color.low,
  );
  block(
    out,
    'wood',
    -length + 0.255,
    length - 0.22,
    -width + 0.2,
    width - 0.2,
    0.013,
    eaves - 0.03,
    color.door,
  );
  for (const side of [-1, 1]) {
    const z = side * width;
    draw(
      out,
      'masonry',
      [
        [-length, 0, z],
        [length, 0, z],
        [length, eaves, z],
        [-length, eaves, z],
      ],
      [0, 0, side],
      color.rubble,
    );
  }
  draw(
    out,
    'masonry',
    [
      [length, 0, -width],
      [length, 0, width],
      [length, eaves, width],
      [length, ridge, 0],
      [length, eaves, -width],
    ],
    [1, 0, 0],
    color.weathered,
  );
  const door = {
    center: 0.58,
    half: 0.71,
    low: 0,
    spring: 1.85,
    rise: 0.23,
    depth: 0.205,
    tint: color.door,
    frame: true,
  };
  const shutter = {
    center: -1.08,
    half: 0.341,
    low: 1.03,
    spring: 1.71,
    rise: 0,
    depth: 0.181,
    tint: color.shutter,
    frame: true,
  };
  const ordered = [shutter, door];
  let cursor = -width;
  for (const o of ordered) {
    const l = o.center - o.half,
      r = o.center + o.half;
    front(out, 'masonry', 0, eaves, cursor, l, 0, color.rubble);
    if (o.low > 0) front(out, 'masonry', 0, o.low, l, r, 0, color.rubble);
    const crown = recess(out, tier, o);
    for (let i = 1; i < crown.length; i++) {
      const [a, y] = crown[i - 1],
        [b, Y] = crown[i];
      draw(
        out,
        'masonry',
        [
          [-length, y, a],
          [-length, Y, b],
          [-length, eaves, b],
          [-length, eaves, a],
        ],
        forward,
        color.rubble,
      );
    }
    cursor = r;
  }
  front(out, 'masonry', 0, eaves, cursor, width, 0, color.rubble);

  const b = (width * (ridge - woodLine)) / (ridge - eaves);
  const vent = {
    center: 0.36,
    half: 0.313,
    low: 3.66,
    spring: 4.267,
    rise: 0,
    depth: 0.175,
    tint: color.shutter,
    frame: false,
  };
  const a = vent.center - vent.half,
    c = vent.center + vent.half;
  front(out, 'masonry', eaves, vent.low, -width, width, 0, color.rubble);
  // The lower gable tapers past the square store vent.
  const span = (y) => (width * (ridge - y)) / (ridge - eaves);
  for (const sign of [-1, 1]) {
    const cut = sign < 0 ? a : c;
    draw(
      out,
      'masonry',
      [
        [-length, vent.low, sign * span(vent.low)],
        [-length, vent.low, cut],
        [-length, vent.spring, cut],
        [-length, vent.spring, sign * span(vent.spring)],
      ],
      forward,
      color.rubble,
    );
  }
  draw(
    out,
    'masonry',
    [
      [-length, vent.spring, -span(vent.spring)],
      [-length, vent.spring, span(vent.spring)],
      [-length, woodLine, b],
      [-length, woodLine, -b],
    ],
    forward,
    color.rubble,
  );
  const leftTrim = span(vent.low),
    slopeTip = span(eaves);
  for (const sign of [-1, 1]) {
    draw(
      out,
      'boards',
      [
        [-length, eaves, sign * slopeTip],
        [-length, vent.low, sign * slopeTip],
        [-length, vent.low, sign * leftTrim],
      ],
      forward,
      color.ancientWood,
    );
  }
  recess(out, tier, vent);
  draw(
    out,
    'boards',
    [
      [-length, woodLine, -b],
      [-length, woodLine, b],
      [-length, ridge, 0],
    ],
    forward,
    color.ancientWood,
  );
  if (tier > 0)
    for (let i = 0; i < 19; i++) {
      const l = mix(-b, b, (i + 0.092) / 19),
        r = mix(-b, b, (i + 0.924) / 19);
      const y = (z) => mix(woodLine, ridge, 1 - Math.abs(z) / b);
      draw(
        out,
        'boards',
        [
          [-length - 0.011, woodLine, l],
          [-length - 0.011, woodLine, r],
          [-length - 0.011, y(r), r],
          [-length - 0.011, y(l), l],
        ],
        forward,
        i % 6 === 1 ? color.grayBoard : color.ancientWood,
      );
    }
  if (tier >= 2) {
    for (let i = 0; i < 11; i++) {
      const z = width * 0.5 + 0.12;
      const h = 0.21 + i * 0.284;
      front(
        out,
        'masonry',
        h,
        h + 0.07,
        z + (i % 3) * 0.27,
        z + (i % 3) * 0.27 + 0.24,
        0.003,
        i % 2 ? color.lighter : color.weathered,
      );
    }
    front(out, 'lime', 2.85, 3.08, 0.46, 0.69, 0.039, color.ashlar);
  }
}

function roofing(out, tier) {
  const x = length + 0.5,
    z = width + 0.38;
  const gutter = eaves - ((ridge - eaves) * (z - width)) / width;
  const rows = [4, 6, 7, 8][tier];
  const panels = [1, 6, 19, 37][tier];
  for (const side of [-1, 1]) {
    for (let j = 0; j < rows; j++) {
      const low = j / rows,
        high = (j + 1) / rows;
      const ys = (t) => mix(gutter, ridge, t),
        zs = (t) => side * mix(z, 0, t);
      const a = ys(low),
        b = ys(high);
      const v = zs(low) + side * (j > 0 ? 0.036 : 0),
        w = zs(high);
      draw(
        out,
        'roof',
        [
          [-x, a, v],
          [x, a, v],
          [x, b, w],
          [-x, b, w],
        ],
        [0, 0, side],
        color.roofDark,
      );
      for (let i = 0; i < panels; i++) {
        const l = mix(-x, x, (i + 0.023) / panels),
          r = mix(-x, x, (i + 0.977) / panels);
        const tint = (3 * i + j * 5 + i * j) % 9 === 3 ? color.shakeLight : color.shake;
        draw(
          out,
          'roof',
          [
            [l, a + 0.005, v],
            [r, a + 0.005, v],
            [r, b + 0.005, w],
            [l, b + 0.005, w],
          ],
          [0, 0, side],
          tint,
        );
      }
      if (j > 0)
        draw(
          out,
          'roof',
          [
            [-x, a, zs(low)],
            [x, a, zs(low)],
            [x, a, v],
            [-x, a, v],
          ],
          [0, -1, 0],
          color.roofDark,
        );
    }
    for (const end of [-1, 1])
      bar(
        out,
        'wood',
        [end * x, gutter - 0.027, side * z],
        [end * x, ridge - 0.077, 0],
        0.15,
        0.093,
        color.roofDark,
      );
    for (const end of [-1, 1])
      draw(
        out,
        'wood',
        [
          [end * length, gutter - 0.017, side * z],
          [end * x, gutter - 0.017, side * z],
          [end * x, ridge - 0.014, 0],
          [end * length, ridge - 0.014, 0],
        ],
        [0, -1, 0],
        color.roofDark,
      );
  }
  bar(
    out,
    'roof',
    [-x - 0.047, ridge + 0.013, 0],
    [x + 0.047, ridge + 0.013, 0],
    0.1,
    0.059,
    color.roofDark,
  );
}

function landing(out, tier) {
  const x = -length;
  const stairGrade = site.gateGrade - site.floor;
  block(out, 'terrace', x - 1.35, x + 0.045, -0.43, 1.56, stairGrade - 0.37, 0.016, color.low);
  for (let i = 0; i < 4; i++) {
    const z = -1.79 + i * 0.35;
    const y = mix(stairGrade + 0.07, 0.01, (i + 1) / 4);
    block(
      out,
      'terrace',
      x - 1.26,
      x + 0.02,
      z,
      z + 0.38,
      stairGrade - 0.29,
      y,
      i % 2 ? color.lighter : color.low,
    );
  }
  if (tier === 0)
    bar(out, 'iron', [x - 1.27, 0.876, -0.35], [x - 1.27, 0.876, 1.49], 0.052, 0.046, color.metal);
  if (tier > 0) {
    bar(out, 'iron', [x - 1.27, 0.876, 1.49], [x + 0.03, 0.876, 1.49], 0.052, 0.046, color.metal);
    bar(out, 'iron', [x - 1.27, 0.876, -0.35], [x - 1.27, 0.876, 1.49], 0.052, 0.046, color.metal);
    const n = tier === 1 ? 4 : 10;
    for (let i = 0; i < n; i++) {
      const z = mix(-0.35, 1.49, i / (n - 1));
      bar(out, 'iron', [x - 1.27, 0.027, z], [x - 1.27, 0.89, z], 0.017, 0.018, color.metal);
    }
    for (const z of [-0.35, 1.49])
      bar(out, 'iron', [x - 0.03, 0.031, z], [x - 0.03, 0.88, z], 0.035, 0.035, color.metal);
    block(out, 'wood', x - 1.402, x - 1.278, 0.12, 0.68, 0.751, 0.86, color.red);
    for (let i = 0; i < 5; i++) {
      const z = 0.15 + i * 0.115;
      draw(
        out,
        'wood',
        [
          [x - 1.415, 0.84, z],
          [x - 1.404, 0.97, z + 0.069],
          [x - 1.421, 0.922, z + 0.103],
        ],
        forward,
        i % 2 ? color.red : color.leaf,
      );
    }
  }
  if (tier >= 2) {
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 7; i++) {
        const z = -0.405 + i * 0.28 + (row % 2) * 0.027;
        const low = -0.58 + row * 0.187 + 0.012 * ((i + row) % 3);
        const high = low + 0.153 + 0.009 * ((2 * i + row) % 4);
        const p = x - 1.35 - 0.016 * (((i + row) % 3) + 1);
        draw(
          out,
          'terrace',
          [
            [p, low, z + 0.024],
            [p - 0.007, low + 0.011, z + 0.224],
            [p, high - 0.032, z + 0.263],
            [p + 0.013, high, z + 0.044],
          ],
          forward,
          (i + row) % 3 === 1 ? color.weathered : color.lighter,
        );
      }
  }
}

function build(out, tier) {
  building(out, tier);
  roofing(out, tier);
  landing(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
