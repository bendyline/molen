/** Žatec's connected hop warehouses and the renovated entrance off Prokop Square. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  areaSign,
  at,
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.89),
  stone: surface('foundation', 'stone_limestone_weathered', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.88),
  brick: surface('trim', 'brick', 0.91),
  screen: surface('wall', 'metal_perforated_round', 0.44, 0.54),
  metal: surface('trim', 'metal_standing_seam', 0.47, 0.37),
  wood: surface('door', 'wood_plain', 0.82),
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.04 },
};
const color = palette({
  cream: 'e1d4b5',
  south: 'cdc1a6',
  west: 'a69e86',
  salmon: 'bd7869',
  lightCream: 'eee5ce',
  darkRose: 'a76052',
  buff: 'bbac91',
  foundation: '9d9990',
  bronzeTile: '8e5041',
  orangeTile: 'a86450',
  plainRoof: '795c50',
  grayRoof: '787272',
  silver: 'b8c3c4',
  bright: 'd0d8d7',
  silverGray: 'abb5b7',
  meshDark: '727f82',
  seam: '65747c',
  blueGlass: '354a51',
  red: 'bc372f',
  green: '34775d',
  deepGreen: '25513d',
  ochre: 'b78c54',
  ochreLight: 'c69a5c',
  mortar: '876647',
  crown: '704e43',
  cavity: '332a28',
  sash: 'eee4d0',
  paintShade: 'd0c5af',
  steelGray: '505952',
});
const styles = {
  cream: {
    tone: color.cream,
    trim: color.lightCream,
    roof: color.plainRoof,
    floors: 3,
    div: 2.65,
    ridge: [5, 6],
    hip: 0.16,
  },
  south: {
    tone: color.south,
    trim: color.paintShade,
    roof: color.orangeTile,
    floors: 3,
    div: 2.85,
    ridge: [2, 3],
    hip: 0.16,
  },
  west: {
    tone: color.west,
    trim: color.buff,
    roof: color.plainRoof,
    floors: 3,
    div: 3.12,
    ridge: [0, 1],
    hip: 0.12,
  },
  salmon: {
    tone: color.salmon,
    trim: color.darkRose,
    roof: color.bronzeTile,
    floors: 3,
    div: 3.0,
    ridge: [4, 5],
    hip: 0,
  },
};
const polygon = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const slide = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

function restoreCornerSkirt(out, part, w, i) {
  const j = (i + 1) % part.ring.length;
  face(
    out,
    'stone',
    [
      at(part.ring[i], part.foundation[i]),
      at(part.ring[j], part.foundation[j]),
      at(part.ring[j], part.sill),
      at(part.ring[i], part.sill),
    ],
    w.normal,
    color.foundation,
  );
}

function fartherWindow(out, w, a, b, c, d, variant) {
  panel(out, 'glass', w, a, b, c, d, 0.015, variant);
}

function opening(out, w, profile, depth) {
  for (const [a, b] of pairs(closed(profile.ring))) {
    const reveal = [w.p(...a), w.p(...b), w.p(...b, -depth), w.p(...a, -depth)];
    const mid = slide(a, b, 0.5);
    const direction = [w.p(...profile.middle, -depth * 0.5), w.p(...mid, -depth * 0.5)];
    face(
      out,
      'stone',
      reveal,
      direction[0].map((p, i) => p - direction[1][i]),
      profile.trim,
    );
  }
  face(
    out,
    profile.slot,
    profile.ring.map((a) => w.p(...a, -depth)),
    w.normal,
    profile.color,
  );
}

function arch(l, b, r, y) {
  const shoulder = y - 0.28,
    width = r - l;
  return [
    [l, b],
    [r, b],
    [r, shoulder],
    [l + 0.86 * width, y - 0.095],
    [l + 0.66 * width, y],
    [l + 0.34 * width, y],
    [l + 0.14 * width, y - 0.095],
    [l, shoulder],
  ];
}

function trimWindow(out, w, p, tier) {
  const [l, b, r, t] = p.bounds;
  if (p.slot === 'wood') return;
  panel(out, 'plaster', w, l - 0.115, r + 0.115, b - 0.092, b + 0.015, 0.06, p.trim);
  panel(out, 'plaster', w, l - 0.085, l - 0.003, b, t, 0.048, p.trim);
  panel(out, 'plaster', w, r + 0.003, r + 0.085, b, t, 0.048, p.trim);
  if (!p.arch) panel(out, 'plaster', w, l - 0.09, r + 0.09, t + 0.005, t + 0.087, 0.05, p.trim);
  if (tier < 2) return;
  const mid = (l + r) / 2,
    bar = (p.arch ? t - 0.27 : t) - 0.04;
  panel(out, 'wood', w, mid - 0.026, mid + 0.026, b + 0.012, bar, -0.15, color.sash);
  for (const y of [b + 0.37 * (t - b), b + 0.72 * (t - b)])
    panel(out, 'wood', w, l + 0.012, r - 0.012, y - 0.019, y + 0.019, -0.152, color.sash);
}

function warehouseWall(out, part, w, edgeIndex, tier, style) {
  const sill = part.sill;
  const profiles = [];
  const bays = Math.max(
    1,
    Math.round((w.length - 0.5) / (tier === 0 ? style.div * 1.75 : style.div)),
  );
  const step = (w.length - 0.5) / bays;
  const special = part.style === 'cream' && edgeIndex === 2;
  const screenBacking = part.style === 'salmon' && edgeIndex === 3;
  const stories = style.floors;
  const band = part.eave / stories;
  if (w.length > 2.5 && !screenBacking) {
    for (let story = tier === 0 ? 1 : 0; story < stories; story++) {
      for (let bay = 0; bay < bays; bay++) {
        const middle = 0.25 + step * (bay + 0.5);
        const door = story === 0 && special && bay === 0;
        const width = door
          ? Math.min(2, step * 0.75)
          : Math.min(1.26, step * 0.54) * (story === 0 ? 1.05 : 1);
        const low = sill + story * band + (door ? 0.02 : 0.94);
        const high = low + (door ? 2.87 : 1.78);
        const a = middle - width / 2,
          b = middle + width / 2;
        const rounded = story === 0 && !door;
        const tone = door ? color.deepGreen : color.blueGlass;
        if (tier < 2) {
          fartherWindow(out, w, a, b, low, high, tone);
          if (tier === 1)
            panel(
              out,
              'plaster',
              w,
              a - 0.092,
              b + 0.092,
              low - 0.075,
              low - 0.012,
              0.05,
              style.trim,
            );
        } else {
          profiles.push({
            bounds: [a, low, b, high],
            ring: rounded ? arch(a, low, b, high) : polygon(a, low, b, high),
            middle: [middle, (low + high) / 2],
            arch: rounded,
            slot: door ? 'wood' : 'glass',
            color: tone,
            trim: style.trim,
          });
        }
      }
    }
  }
  const rect = polygon(0, sill, w.length, sill + part.eave);
  const shape = rect.concat(...profiles.map((p) => p.ring));
  const holes = [];
  let index = rect.length;
  for (const p of profiles) {
    holes.push(index);
    index += p.ring.length;
  }
  const triangles = earcut(shape.flat(), holes);
  for (let j = 0; j < triangles.length; j += 3) {
    face(
      out,
      'plaster',
      triangles.slice(j, j + 3).map((k) => w.p(...shape[k])),
      w.normal,
      style.tone,
    );
  }
  for (const p of profiles) {
    opening(out, w, p, 0.172);
    trimWindow(out, w, p, tier);
  }
  if (screenBacking) return;
  for (let story = tier === 0 ? stories - 1 : 1; story < stories; story++) {
    const y = sill + story * band;
    panel(out, 'plaster', w, 0, w.length, y - 0.07, y + 0.14, 0.055, style.trim);
  }
  panel(
    out,
    'plaster',
    w,
    0,
    w.length,
    sill + part.eave - 0.29,
    sill + part.eave - 0.07,
    0.1,
    style.trim,
  );
  if (tier > 1 && w.length > 5) {
    for (const x of [0.24, w.length - 0.24]) {
      panel(
        out,
        'plaster',
        w,
        x - 0.17,
        x + 0.17,
        sill + 0.03,
        sill + part.eave - 0.29,
        0.038,
        style.trim,
      );
    }
    const bottom = sill + 0.3;
    for (let j = 0; j < 4; j++) {
      const height = bottom + j * 0.43;
      const intersections = profiles
        .map((p) => p.bounds)
        .filter(([, b, , t]) => height >= b - 0.1 && height < t + 0.06)
        .sort((a, b) => a[0] - b[0]);
      let left = 0.025;
      for (const [l, , r] of intersections) {
        if (l - 0.11 > left)
          panel(out, 'plaster', w, left, l - 0.11, height, height + 0.034, 0.022, color.foundation);
        left = r + 0.11;
      }
      if (w.length - 0.025 > left)
        panel(
          out,
          'plaster',
          w,
          left,
          w.length - 0.025,
          height,
          height + 0.034,
          0.022,
          color.foundation,
        );
    }
  }
}

function splitByRidge(points, signed, side) {
  const ring = [];
  for (const [a, b] of pairs(closed(points))) {
    const va = signed(a),
      vb = signed(b);
    if (va * side >= 0) ring.push(a);
    if (va * vb < -1e-12) ring.push(slide(a, b, va / (va - vb)));
  }
  return ring;
}

function slopingRoof(out, part, style, tier) {
  const [a, b] = style.ridge.map((i) => part.ring[i]);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const direction = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const ortho = [-direction[1], direction[0]];
  const dot = (p, n) => p[0] * n[0] + p[1] * n[1];
  const side = part.ring.map((p) => dot(p, ortho));
  const end = part.ring.map((p) => dot(p, direction));
  const min = Math.min(...side),
    max = Math.max(...side),
    centre = (min + max) / 2;
  const eave = part.sill + part.eave;
  const signed = (p) => dot(p, ortho) - centre;
  const y = (p) => {
    const width = 1 - Math.min(1, (Math.abs(signed(p)) * 2) / (max - min));
    const distance = Math.min(
      dot(p, direction) - Math.min(...end),
      Math.max(...end) - dot(p, direction),
    );
    const hip =
      style.hip === 0 ? 1 : Math.min(1, Math.max(0, distance) / (style.hip * (max - min)));
    return eave + part.rise * width * hip;
  };
  const points = [...part.ring];
  const all = earcut(points.flat());
  for (let i = 0; i < all.length; i += 3) {
    const tri = all.slice(i, i + 3).map((k) => points[k]);
    for (const side of [1, -1]) {
      const piece = splitByRidge(tri, signed, side);
      if (piece.length >= 3)
        face(
          out,
          'roof',
          piece.map((p) => at(p, y(p))),
          up,
          style.roof,
        );
    }
  }
  const sign = areaSign(points);
  for (const [a, b] of pairs(closed(points))) {
    const sa = signed(a),
      sb = signed(b);
    const ridgePoints = sa * sb < -1e-12 ? [a, slide(a, b, sa / (sa - sb)), b] : [a, b];
    const w = edge(a, b, sign);
    for (const [p, q] of pairs(ridgePoints)) {
      if (y(p) - eave < 1e-5 && y(q) - eave < 1e-5) continue;
      const strip = [at(p, eave), at(q, eave)];
      if (y(q) - eave > 1e-5) strip.push(at(q, y(q)));
      if (y(p) - eave > 1e-5) strip.push(at(p, y(p)));
      face(out, 'plaster', strip, w.normal, style.tone);
    }
    if (tier > 0) panel(out, 'roof', w, 0, w.length, eave - 0.098, eave + 0.018, 0.115, style.roof);
  }
}

const glyphs = {
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.48],
      [1, 1],
      [1, 0],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.18],
      [0.18, 0],
      [0.83, 0],
      [1, 0.18],
      [1, 1],
    ],
  ],
  Z: [
    [
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  E: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.53],
      [0.81, 0.53],
    ],
  ],
};

function sign(out, w, centerY) {
  const word = 'MUZEUM';
  const width = 0.48,
    gap = 0.15;
  const start = w.length * 0.86;
  for (let letter = 0; letter < word.length; letter++) {
    const origin = start - letter * (width + gap);
    for (const path of glyphs[word[letter]]) {
      const points = path.map(([x, y]) => w.p(origin - x * width, centerY + y * 0.86, 0.054));
      for (const [a, b] of pairs(points)) tube(out, 'metal', a, b, 0.052, color.red, 4);
    }
  }
}

function silverEntrance(out, part, tier) {
  const signOfArea = areaSign(part.ring);
  for (const [[a, b], i] of pairs(closed(part.ring)).map((p, i) => [p, i])) {
    const w = edge(a, b, signOfArea);
    restoreCornerSkirt(out, part, w, i);
    const main = i === 2;
    const h = part.sill + part.eave;
    const y0 = part.sill;
    panel(out, 'metal', w, 0, w.length, y0, h, -0.037, color.meshDark);
    const rows = tier === 0 ? 2 : 7;
    for (let row = 0; row < rows; row++) {
      const columns = tier === 0 ? 3 : 6;
      const height = part.eave / rows;
      const span = w.length / columns;
      const low = y0 + row * height;
      for (let column = 0; column < columns; column++) {
        const l = span * column + (row % 2) * 0.23 * span;
        const r = Math.min(w.length, l + span);
        if (r - l < 0.04) continue;
        const shade = [color.silver, color.bright, color.silverGray][(column + 3 * row + i) % 3];
        panel(out, 'screen', w, l + 0.008, r - 0.011, low + 0.013, low + height - 0.014, 0, shade);
        if (column === 0 && row % 2 === 1)
          panel(
            out,
            'screen',
            w,
            0.005,
            l - 0.017,
            low + 0.013,
            low + height - 0.014,
            0,
            color.silver,
          );
      }
    }
    panel(out, 'metal', w, 0, w.length, h - 0.08, h + 0.033, 0.031, color.bright);
    if (!main) continue;
    const left = w.length * 0.14,
      right = w.length * 0.36;
    panel(out, 'wood', w, left, right, y0 + 0.015, y0 + 4.08, 0.023, color.green);
    panel(
      out,
      'metal',
      w,
      left,
      right * 0.34 + left * 0.66,
      y0 + 0.015,
      y0 + 4.08,
      0.036,
      color.red,
    );
    if (tier > 0) sign(out, w, y0 + 6.7);
    else
      panel(
        out,
        'metal',
        w,
        w.length * 0.55,
        w.length * 0.84,
        y0 + 6.88,
        y0 + 7.24,
        0.028,
        color.red,
      );
  }
  cap(out, 'metal', part.ring, part.sill + part.eave, color.grayRoof);
}

function chimney(out, spec, tier, index) {
  const [x, z] = spec.origin;
  const n = [8, 14, 18, 22][tier];
  const radius = spec.radius;
  const levels =
    tier === 0
      ? [
          [spec.base, 1],
          [spec.top - 1.0, 0.6],
          [spec.top - 0.38, 0.71],
          [spec.top, 0.72],
        ]
      : [
          [spec.base, 1],
          [spec.top - 1.2, 0.59],
          [spec.top - 0.91, 0.68],
          [spec.top - 0.58, 0.68],
          [spec.top - 0.37, 0.74],
          [spec.top, 0.72],
        ];
  function point(i, y, r) {
    const a = (2 * Math.PI * i) / n;
    return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
  }
  for (let j = 0; j < levels.length - 1; j++) {
    const [a, ra] = levels[j],
      [b, rb] = levels[j + 1];
    const c =
      j === levels.length - 2
        ? color.crown
        : j === 1
          ? color.mortar
          : index === 0
            ? color.ochreLight
            : color.ochre;
    for (let i = 0; i < n; i++) {
      const side = [
        Math.cos((2 * Math.PI * (i + 0.5)) / n),
        0,
        Math.sin((2 * Math.PI * (i + 0.5)) / n),
      ];
      face(
        out,
        'brick',
        [
          point(i, a, ra * radius),
          point(i + 1, a, ra * radius),
          point(i + 1, b, rb * radius),
          point(i, b, rb * radius),
        ],
        side,
        c,
      );
    }
  }
  for (let i = 0; i < n; i++) {
    const r = radius * 0.72,
      inner = r - 0.125;
    face(
      out,
      'brick',
      [
        point(i, spec.top, r),
        point(i + 1, spec.top, r),
        point(i + 1, spec.top, inner),
        point(i, spec.top, inner),
      ],
      up,
      color.crown,
    );
    const inward = [
      -Math.cos((2 * Math.PI * (i + 0.5)) / n),
      0,
      -Math.sin((2 * Math.PI * (i + 0.5)) / n),
    ];
    face(
      out,
      'brick',
      [
        point(i, spec.top, inner),
        point(i + 1, spec.top, inner),
        point(i + 1, spec.top - 0.3, inner),
        point(i, spec.top - 0.3, inner),
      ],
      inward,
      color.cavity,
    );
  }
  cap(
    out,
    'brick',
    Array.from({ length: n }, (_, i) => point(i, spec.top, radius * 0.6)).map(([a, , b]) => [a, b]),
    spec.top - 0.3,
    color.cavity,
  );
  if (tier < 2) return;
  for (let y = spec.top - 1.2; y > spec.base + 0.2; y -= tier === 3 ? 0.52 : 1.04) {
    const frac = (y - spec.base) / (spec.top - 1.2 - spec.base);
    const rail = radius * mix(1, 0.59, frac) + 0.05;
    tube(out, 'metal', [x - 0.15, y, z - rail], [x + 0.15, y, z - rail], 0.022, color.steelGray, 4);
  }
}

function build(out, tier) {
  for (const part of site.parts) {
    if (part.style === 'screen') {
      silverEntrance(out, part, tier);
      continue;
    }
    const style = styles[part.style];
    const sign = areaSign(part.ring);
    for (const [[a, b], i] of pairs(closed(part.ring)).map((p, i) => [p, i])) {
      const w = edge(a, b, sign);
      restoreCornerSkirt(out, part, w, i);
      warehouseWall(out, part, w, i, tier, style);
    }
    slopingRoof(out, part, style, tier);
  }
  for (const [index, part] of site.chimneys.entries()) chimney(out, part, tier, index);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
