import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  terrace: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.97 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.92 },
  bracket: { slot: 'trim', graph: 'wood_vertical', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
};

const C = {
  stone: rgb('9a9485'),
  earth: rgb('9d8972'),
  terrace: rgb('aba18a'),
  plaster: rgb('d1c5ae'),
  timber: rgb('92765d'),
  aged: rgb('775c49'),
  dark: rgb('51463e'),
  tile: rgb('60636a'),
  lip: rgb('73757b'),
};

const F = facade(site.origin, site.axis);
const { grade, gateGrade } = site;
const position = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const mix = (a, b, t) => a + (b - a) * t;
const rect = (out, slot, [a, b, c, d], low, high, color, options) =>
  fbox(out, slot, F, a, b, low, high, c, d, color, options);

function curvedRoof(out, bounds, eave, high, level, ornament) {
  const [a, b, c, d] = bounds;
  const center = (c + d) * 0.5,
    half = (d - c) * 0.5;
  const fractions = level === 0 ? [0, 0.61, 1] : [0, 0.28, 0.56, 0.8, 1];
  const divisions = [2, 4, 7, 12][level];
  const grid = (side, t, s) => {
    const cornerLift = 0.43 * Math.pow(Math.abs(2 * s - 1), 4) * (1 - t);
    return F.P(
      mix(a, b, s),
      eave + (high - eave) * Math.pow(t, 1.56) + cornerLift,
      center + side * half * (1 - t),
    );
  };
  for (const side of [-1, 1]) {
    for (let j = 1; j < fractions.length; j++) {
      const t = fractions[j - 1],
        T = fractions[j];
      for (let i = 0; i < divisions; i++) {
        const s = (side === 1 ? i : divisions - i) / divisions,
          S = s + side / divisions;
        const A = grid(side, t, s),
          B = grid(side, t, S),
          D = grid(side, T, s),
          E = grid(side, T, S);
        tri(out, 'tile', A, B, E, C.tile);
        tri(out, 'tile', A, E, D, C.tile);
      }
    }
    for (let i = 0; i < divisions; i++) {
      const s = (side === 1 ? i : divisions - i) / divisions,
        S = s + side / divisions;
      const A = grid(side, 0, s),
        B = grid(side, 0, S);
      const below = ([x, y, z]) => [x, y - 0.18, z];
      quad4(out, 'tile', A, below(A), below(B), B, C.lip);
      const innerA = F.P(mix(a, b, s), eave - 0.31, center + side * half * 0.6);
      const innerB = F.P(mix(a, b, S), eave - 0.31, center + side * half * 0.6);
      tri(out, 'timber', below(A), innerA, innerB, C.aged);
      tri(out, 'timber', below(A), innerB, below(B), C.aged);
    }
    for (let j = 1; j < fractions.length; j++) {
      const t = fractions[j - 1],
        T = fractions[j];
      for (const edge of [0, 1]) {
        const s = edge ? b : a;
        const p = grid(side, t, edge),
          q = grid(side, T, edge);
        const lowP = F.P(s, eave - 0.1, center + side * half * (1 - t));
        const lowQ = F.P(s, eave - 0.1, center + side * half * (1 - T));
        const sign = side * (edge ? 1 : -1);
        const pts = sign > 0 ? [lowP, lowQ, q, p] : [lowQ, lowP, p, q];
        quad4(out, 'timber', ...pts, C.aged);
      }
    }
  }
  rect(out, 'tile', [a, b, center - 0.11, center + 0.11], high - 0.07, high + 0.14, C.lip);
  if (level >= 1 && ornament) {
    for (const [u, U] of [
      [a, a + 0.49],
      [b - 0.49, b],
    ])
      rect(out, 'tile', [u, U, center - 0.16, center + 0.16], high + 0.12, high + 0.3, C.lip);
  }
}

const portalLeft = -1.91,
  portalRight = 1.31;

function vents(
  out,
  face,
  bottom,
  top,
  count,
  level,
  { passage = false, solidWood = false, highWindows = false } = {},
) {
  const spacing = face.length / count,
    base = bottom + 0.47,
    lintel = top - 0.51;
  const gap = (u) => passage && u > face.length * 0.46 && u < face.length * 0.54;
  for (let i = 0; i < count; i++) {
    const u = spacing * (i + 0.5);
    if (gap(u)) continue;
    const left = u - spacing * 0.33,
      right = u + spacing * 0.33;
    const y0 = base + 0.09,
      y1 = base + (highWindows ? 1.67 : 1.31),
      y2 = lintel - (highWindows ? 1.1 : 1.47),
      y3 = lintel;
    fbox(
      out,
      'bracket',
      face,
      u - spacing * 0.5 - 0.069,
      u - spacing * 0.5 + 0.069,
      bottom,
      top,
      -0.03,
      0.13,
      C.timber,
    );
    const windows = solidWood
      ? [[y0, y3]]
      : [
          [y0, y1],
          [y2, y3],
        ];
    for (const [y, Y] of windows) {
      fbox(out, 'timber', face, left, right, y, Y, 0.018, 0.047, C.dark);
      if (level >= 2) {
        const bars = level === 2 ? 3 : 15;
        for (let bar = 0; bar < bars; bar++) {
          const x = mix(left, right, (bar + 0.5) / bars);
          fbox(out, 'bracket', face, x - 0.028, x + 0.028, y, Y, 0.045, 0.079, C.timber);
        }
        for (const rail of [y, Y - 0.084])
          fbox(
            out,
            'bracket',
            face,
            left - 0.05,
            right + 0.05,
            rail,
            rail + 0.084,
            0.024,
            0.094,
            C.timber,
          );
      }
    }
    if (level >= 2) {
      const depth = level === 2 ? 0.31 : 0.45;
      fbox(out, 'bracket', face, u - 0.21, u + 0.21, top - 0.45, top - 0.21, -0.08, depth, C.aged, {
        bottom: true,
      });
      fbox(
        out,
        'bracket',
        face,
        u - 0.26,
        u + 0.26,
        top - 0.27,
        top - 0.06,
        -0.04,
        depth + 0.14,
        C.aged,
        { bottom: true },
      );
    }
  }
  fbox(out, 'bracket', face, 0, face.length, top - 0.19, top + 0.07, -0.09, 0.12, C.aged, {
    bottom: true,
  });
}

function archive(out, part, level) {
  const { name, bounds, eave, height } = part;
  const [a, b, c, d] = bounds;
  const lower = name === 'south archive',
    long = b - a > 30;
  const w = long ? 1.08 : 0.55,
    e = long ? 1.12 : 0.52;
  const bottom = grade + 0.45,
    high = grade + eave - 0.16;
  const A = a + w,
    B = b - w,
    C0 = c + e,
    D = d - e;
  const spans = lower
    ? [
        [A, portalLeft],
        [portalRight, B],
      ]
    : [[A, B]];
  const plinth = [C0 - 0.46, D + 0.46];
  for (const [u, U] of spans) {
    rect(out, 'stone', [u - 0.4, U + 0.4, ...plinth], grade - 0.13, bottom, C.stone);
    rect(out, 'plaster', [u, U, C0, D], bottom, high, C.plaster);
  }
  if (lower) {
    rect(
      out,
      'bracket',
      [portalLeft - 0.11, portalRight + 0.11, C0, D],
      high - 0.66,
      high + 0.08,
      C.aged,
      { bottom: true },
    );
    rect(
      out,
      'bracket',
      [portalLeft - 0.21, portalLeft + 0.065, C0 - 0.12, D + 0.1],
      bottom,
      high - 0.46,
      C.timber,
    );
    rect(
      out,
      'bracket',
      [portalRight - 0.071, portalRight + 0.21, C0 - 0.12, D + 0.1],
      bottom,
      high - 0.46,
      C.timber,
    );
  }
  curvedRoof(out, bounds, grade + eave, grade + height - 0.14, level, true);
  if (level === 0) return;
  const face = (u, v, U, V) => wallFace(position(u, v), position(U, V));
  const count = long ? 15 : 2;
  const roofFlanks = [
    [face(A, D, B, D), lower],
    [face(B, C0, A, C0), !lower],
  ];
  for (const [f, highWindows] of roofFlanks)
    vents(out, f, bottom, high, count, level, { passage: lower, highWindows, solidWood: !long });
  if (level >= 2)
    for (const f of [face(B, D, B, C0), face(A, C0, A, D)])
      vents(out, f, bottom, high, 3, level, { solidWood: !long });
}

function steps(out, path, start, end, width, level) {
  const [[a, b], [c, d]] = path;
  const frame = wallFace(position(a, b), position(c, d));
  const n = [5, 10, 18, 31][level];
  for (let i = 0; i < n; i++) {
    const low = mix(start, end, i / n),
      high = mix(start, end, (i + 1) / n);
    fbox(
      out,
      'stone',
      frame,
      (i * frame.length) / n,
      ((i + 1) * frame.length) / n,
      low - 0.65,
      high,
      -width,
      width,
      C.stone,
    );
  }
}

function terrace(out, level) {
  const [a, b, c, d] = site.bounds;
  const [left, right] = [portalLeft - 0.13, portalRight + 0.13];
  const throat = 12.62;
  rect(out, 'terrace', [a, b, c, throat], site.foundation, grade, C.terrace);
  rect(out, 'stone', [a, left, throat, d], site.foundation, grade, C.stone);
  rect(out, 'stone', [right, b, throat, d], site.foundation, grade, C.stone);
  const inner = [
    [(left + right) / 2, d + 0.26],
    [(left + right) / 2, throat],
  ];
  steps(out, inner, gateGrade, grade, (right - left) * 0.5, level);
  const top = site.approach[1];
  const lower = [site.approach[0], [top[0] - 0.4, 24.18]];
  steps(out, lower, site.startGrade, gateGrade, 2.13, level);
  rect(out, 'stone', [-3.96, 1.73, d, 24.27], site.foundation, gateGrade, C.stone);
  if (level === 0) return;
  for (const [u, U] of [
    [a, left],
    [right, b],
  ]) {
    for (let course = 0; course < 9; course++) {
      const low = grade - 3.63 + course * 0.394;
      rect(
        out,
        course % 3 === 0 ? 'stone' : 'earth',
        [u, U, d - 0.24, d + 0.018 + (course % 2) * 0.037],
        low,
        low + 0.199,
        course % 3 === 0 ? C.stone : C.earth,
      );
    }
  }
}

function entrance(out, part, level) {
  const [a, b, c, d] = part.bounds;
  const center = (a + b) * 0.5,
    base = gateGrade + 0.09,
    eave = gateGrade + part.eave;
  for (const u of [a + 0.69, b - 0.69]) {
    for (const v of [c + 0.7, d - 0.7]) {
      rect(
        out,
        'stone',
        [u - 0.29, u + 0.29, v - 0.27, v + 0.27],
        gateGrade - 0.08,
        base + 0.24,
        C.stone,
      );
      rect(out, 'bracket', [u - 0.19, u + 0.19, v - 0.21, v + 0.21], base + 0.19, eave, C.aged);
      if (level >= 1)
        for (let i = 0; i < 3; i++)
          rect(
            out,
            'bracket',
            [
              u - 0.26 - i * 0.065,
              u + 0.26 + i * 0.065,
              v - 0.27 - i * 0.075,
              v + 0.27 + i * 0.075,
            ],
            eave - 0.54 + i * 0.18,
            eave - 0.36 + i * 0.18,
            C.aged,
            { bottom: true },
          );
    }
  }
  rect(out, 'timber', [a + 0.4, b - 0.4, c + 0.34, d - 0.34], eave - 0.72, eave - 0.08, C.timber, {
    bottom: true,
  });
  curvedRoof(out, part.bounds, eave, gateGrade + part.height - 0.14, level, true);
  if (level >= 1)
    rect(
      out,
      'bracket',
      [center - 1.3, center + 1.3, d - 0.36, d - 0.14],
      eave - 0.83,
      eave - 0.25,
      C.dark,
    );
}

function build(out, level) {
  terrace(out, level);
  for (const part of site.buildings) {
    if (part.name === 'entrance gate') entrance(out, part, level);
    else archive(out, part, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
